import { OrderStatus, Prisma } from '@prisma/client';
import prisma from '../../lib/prisma';
import ApiError from '../../utils/ApiError';
import { calculatePagination, IPaginationOptions } from '../../utils/pagination';
import { TCreateOrderPayload, TUpdateOrderStatusPayload } from './order.validation';

export type TOrderQuery = IPaginationOptions & {
  status?: string;
  userId?: string;
};

type TAuthUser = NonNullable<Express.Request['user']>;

/** Shared nested include used by every order read. */
const orderInclude = {
  items: {
    include: { product: { select: { id: true, name: true, image: true, price: true } } },
  },
  user: { select: { id: true, name: true, email: true } },
} satisfies Prisma.OrderInclude;

const roundMoney = (value: number): number => Math.round(value * 100) / 100;

/**
 * Creates an order inside a transaction:
 * validates products & stock, computes the total server-side,
 * creates order + items and decrements product stock atomically.
 */
const createOrder = async (userId: string, payload: TCreateOrderPayload) => {
  const productIds = [...new Set(payload.items.map((item) => item.productId))];

  if (productIds.length !== payload.items.length) {
    throw new ApiError(400, 'Duplicate products are not allowed in a single order');
  }

  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, isDeleted: false },
  });

  if (products.length !== productIds.length) {
    throw new ApiError(404, 'One or more products were not found');
  }

  for (const item of payload.items) {
    const product = products.find((p) => p.id === item.productId)!;
    if (product.stock < item.quantity) {
      throw new ApiError(
        400,
        `Insufficient stock for "${product.name}". Available: ${product.stock}`,
      );
    }
  }

  const totalAmount = roundMoney(
    payload.items.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.productId)!;
      return sum + product.price * item.quantity;
    }, 0),
  );

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: {
        userId,
        totalAmount,
        status: 'PENDING',
        items: {
          create: payload.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: products.find((p) => p.id === item.productId)!.price,
          })),
        },
      },
      include: orderInclude,
    });

    for (const item of payload.items) {
      const product = products.find((p) => p.id === item.productId)!;
      const remainingStock = product.stock - item.quantity;

      await tx.product.update({
        where: { id: item.productId },
        data: {
          stock: remainingStock,
          ...(remainingStock === 0 && { status: 'OUT_OF_STOCK' }),
        },
      });
    }

    return order;
  });
};

/**
 * Lists orders. Regular users only ever see their own orders;
 * admins can list all orders and filter by user/status.
 */
const getAllOrders = async (query: TOrderQuery, authUser: TAuthUser) => {
  const { status, userId } = query;
  const { page, limit, skip, sortBy, sortOrder } = calculatePagination(query);

  const where: Prisma.OrderWhereInput = { isDeleted: false };

  if (authUser.role === 'USER') {
    where.userId = authUser.id;
  } else if (userId) {
    where.userId = userId;
  }
  if (status) {
    where.status = status as OrderStatus;
  }

  const [total, orders] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder } as Prisma.OrderOrderByWithRelationInput,
      include: orderInclude,
    }),
  ]);

  return {
    meta: { page, limit, total, totalPage: Math.ceil(total / limit) },
    data: orders,
  };
};

/** Fetches one order — owner or admin only. */
const getSingleOrder = async (id: string, authUser: TAuthUser) => {
  const order = await prisma.order.findFirst({
    where: { id, isDeleted: false },
    include: orderInclude,
  });

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  const isAdmin = authUser.role === 'ADMIN' || authUser.role === 'SUPER_ADMIN';
  if (authUser.role === 'USER' && order.userId !== authUser.id) {
    throw new ApiError(403, 'You are not permitted to view this order');
  }
  if (!isAdmin && order.userId !== authUser.id) {
    throw new ApiError(403, 'You are not permitted to view this order');
  }

  return order;
};

/** Admin-only status transition. Cancelling restores product stock. */
const updateOrderStatus = async (id: string, payload: TUpdateOrderStatusPayload) => {
  const order = await prisma.order.findFirst({
    where: { id, isDeleted: false },
    include: { items: true },
  });

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  if (order.status === 'CANCELLED') {
    throw new ApiError(400, 'A cancelled order cannot be updated');
  }

  const { status } = payload;

  return prisma.$transaction(async (tx) => {
    if (status === 'CANCELLED') {
      for (const item of order.items) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });

        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: { increment: item.quantity },
            ...(product?.status === 'OUT_OF_STOCK' && { status: 'AVAILABLE' }),
          },
        });
      }
    }

    return tx.order.update({
      where: { id },
      data: { status },
      include: orderInclude,
    });
  });
};

/**
 * Soft-deletes (cancels) an order.
 * Owners can only delete their own orders that are not DELIVERED.
 * Stock is restored when the order had not shipped yet.
 */
const softDeleteOrder = async (id: string, authUser: TAuthUser) => {
  const order = await prisma.order.findFirst({
    where: { id, isDeleted: false },
    include: { items: true },
  });

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  const isAdmin = authUser.role === 'ADMIN' || authUser.role === 'SUPER_ADMIN';
  if (order.userId !== authUser.id && !isAdmin) {
    throw new ApiError(403, 'You are not permitted to delete this order');
  }
  if (order.status === 'DELIVERED' && !isAdmin) {
    throw new ApiError(400, 'Delivered orders cannot be deleted');
  }
  if (order.status === 'CANCELLED') {
    await prisma.order.update({ where: { id }, data: { isDeleted: true } });
    return { id };
  }

  const restockable = ['PENDING', 'PROCESSING'].includes(order.status);

  return prisma.$transaction(async (tx) => {
    if (restockable) {
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity }, status: 'AVAILABLE' },
        });
      }
    }

    return tx.order.update({
      where: { id },
      data: { isDeleted: true, status: 'CANCELLED' },
      include: orderInclude,
    });
  });
};

export const OrderService = {
  createOrder,
  getAllOrders,
  getSingleOrder,
  updateOrderStatus,
  softDeleteOrder,
};
