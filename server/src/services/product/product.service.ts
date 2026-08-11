import { Prisma, ProductStatus } from '@prisma/client';
import prisma from '../../lib/prisma';
import ApiError from '../../utils/ApiError';
import { calculatePagination, IPaginationOptions } from '../../utils/pagination';
import { TProductPayload, TUpdateProductPayload } from './product.validation';

export type TProductQuery = IPaginationOptions & {
  searchTerm?: string;
  categoryId?: string;
  status?: string;
  minPrice?: string;
  maxPrice?: string;
};

/** Creates a product after verifying the target category exists. */
const createProduct = async (payload: TProductPayload) => {
  const category = await prisma.category.findFirst({
    where: { id: payload.categoryId, isDeleted: false },
  });

  if (!category) {
    throw new ApiError(404, 'Category not found. Assign the product to a valid category');
  }

  const derivedStatus: ProductStatus =
    payload.status ?? (payload.stock === 0 ? 'OUT_OF_STOCK' : 'AVAILABLE');

  return prisma.product.create({
    data: { ...payload, status: derivedStatus },
    include: { category: { select: { id: true, title: true } } },
  });
};

/**
 * Lists products with search, category/status filters,
 * price range and pagination (public storefront endpoint).
 */
const getAllProducts = async (query: TProductQuery) => {
  const { searchTerm, categoryId, status, minPrice, maxPrice } = query;
  const { page, limit, skip, sortBy, sortOrder } = calculatePagination(query);

  const where: Prisma.ProductWhereInput = { isDeleted: false };

  if (categoryId) {
    where.categoryId = categoryId;
  }
  if (status) {
    where.status = status as ProductStatus;
  }
  if (searchTerm) {
    where.OR = [
      { name: { contains: searchTerm, mode: 'insensitive' } },
      { description: { contains: searchTerm, mode: 'insensitive' } },
    ];
  }
  if (minPrice || maxPrice) {
    where.price = {
      ...(minPrice && { gte: Number(minPrice) }),
      ...(maxPrice && { lte: Number(maxPrice) }),
    };
  }

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder } as Prisma.ProductOrderByWithRelationInput,
      include: {
        category: { select: { id: true, title: true } },
        _count: { select: { reviews: { where: { isDeleted: false } } } },
      },
    }),
  ]);

  return {
    meta: { page, limit, total, totalPage: Math.ceil(total / limit) },
    data: products,
  };
};

/** Fetches one product with category, reviews and computed average rating. */
const getSingleProduct = async (id: string) => {
  const product = await prisma.product.findFirst({
    where: { id, isDeleted: false },
    include: {
      category: { select: { id: true, title: true } },
      reviews: {
        where: { isDeleted: false },
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { id: true, name: true, profileImage: true } } },
      },
    },
  });

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  const aggregate = await prisma.review.aggregate({
    where: { productId: id, isDeleted: false },
    _avg: { rating: true },
    _count: true,
  });

  return {
    ...product,
    averageRating: Number((aggregate._avg.rating ?? 0).toFixed(1)),
    reviewCount: aggregate._count,
  };
};

/** Partially updates a product; re-derives status when stock hits zero. */
const updateProduct = async (id: string, payload: TUpdateProductPayload) => {
  const product = await prisma.product.findFirst({ where: { id, isDeleted: false } });

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  if (payload.categoryId) {
    const category = await prisma.category.findFirst({
      where: { id: payload.categoryId, isDeleted: false },
    });
    if (!category) {
      throw new ApiError(404, 'Category not found. Assign the product to a valid category');
    }
  }

  const data: Prisma.ProductUpdateInput = {
    name: payload.name,
    description: payload.description,
    price: payload.price,
    stock: payload.stock,
    image: payload.image === undefined ? undefined : payload.image,
    status: payload.status,
    ...(payload.categoryId && {
      category: { connect: { id: payload.categoryId } },
    }),
  };

  const nextStock = payload.stock ?? product.stock;
  if (!payload.status && nextStock === 0 && product.status === 'AVAILABLE') {
    data.status = 'OUT_OF_STOCK';
  }

  return prisma.product.update({
    where: { id },
    data,
    include: { category: { select: { id: true, title: true } } },
  });
};

/** Soft-deletes a product (keeps order history intact). */
const softDeleteProduct = async (id: string) => {
  const product = await prisma.product.findFirst({ where: { id, isDeleted: false } });

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  await prisma.product.update({ where: { id }, data: { isDeleted: true } });

  return { id };
};

export const ProductService = {
  createProduct,
  getAllProducts,
  getSingleProduct,
  updateProduct,
  softDeleteProduct,
};
