import { Prisma } from '@prisma/client';
import prisma from '../../lib/prisma';
import ApiError from '../../utils/ApiError';
import { calculatePagination, IPaginationOptions } from '../../utils/pagination';
import { TCreateReviewPayload, TUpdateReviewPayload } from './review.validation';

export type TReviewQuery = IPaginationOptions & {
  productId?: string;
  rating?: string;
};

const reviewInclude = {
  user: { select: { id: true, name: true, profileImage: true } },
  product: { select: { id: true, name: true } },
} satisfies Prisma.ReviewInclude;

/**
 * Creates a review. One review per user per product:
 * - active duplicate → 409
 * - previously soft-deleted review → revived with the new data
 */
const createReview = async (userId: string, payload: TCreateReviewPayload) => {
  const [user, product] = await Promise.all([
    prisma.user.findFirst({ where: { id: userId, isDeleted: false } }),
    prisma.product.findFirst({ where: { id: payload.productId, isDeleted: false } }),
  ]);

  if (!user) {
    throw new ApiError(401, 'User account not found');
  }
  if (!product) {
    throw new ApiError(404, 'Product not found. You can only review existing products');
  }

  const existing = await prisma.review.findUnique({
    where: { userId_productId: { userId, productId: payload.productId } },
  });

  if (existing && !existing.isDeleted) {
    throw new ApiError(409, 'You have already reviewed this product');
  }

  if (existing) {
    return prisma.review.update({
      where: { id: existing.id },
      data: { rating: payload.rating, comment: payload.comment, isDeleted: false },
      include: reviewInclude,
    });
  }

  return prisma.review.create({
    data: { userId, productId: payload.productId, rating: payload.rating, comment: payload.comment },
    include: reviewInclude,
  });
};

/** Lists reviews, filterable by product and rating (public). */
const getAllReviews = async (query: TReviewQuery) => {
  const { productId, rating } = query;
  const { page, limit, skip, sortBy, sortOrder } = calculatePagination(query);

  const where: Prisma.ReviewWhereInput = { isDeleted: false };

  if (productId) {
    where.productId = productId;
  }
  if (rating) {
    where.rating = Number(rating);
  }

  const [total, reviews] = await Promise.all([
    prisma.review.count({ where }),
    prisma.review.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder } as Prisma.ReviewOrderByWithRelationInput,
      include: reviewInclude,
    }),
  ]);

  return {
    meta: { page, limit, total, totalPage: Math.ceil(total / limit) },
    data: reviews,
  };
};

/** Fetches one review by id. */
const getSingleReview = async (id: string) => {
  const review = await prisma.review.findFirst({
    where: { id, isDeleted: false },
    include: reviewInclude,
  });

  if (!review) {
    throw new ApiError(404, 'Review not found');
  }

  return review;
};

/** Updates a review — only its author may edit it. */
const updateReview = async (id: string, payload: TUpdateReviewPayload, userId: string) => {
  const review = await prisma.review.findFirst({ where: { id, isDeleted: false } });

  if (!review) {
    throw new ApiError(404, 'Review not found');
  }
  if (review.userId !== userId) {
    throw new ApiError(403, 'You can only update your own review');
  }

  return prisma.review.update({
    where: { id },
    data: payload,
    include: reviewInclude,
  });
};

/** Soft-deletes a review — author or any admin. */
const softDeleteReview = async (id: string, authUser: NonNullable<Express.Request['user']>) => {
  const review = await prisma.review.findFirst({ where: { id, isDeleted: false } });

  if (!review) {
    throw new ApiError(404, 'Review not found');
  }

  const isAdmin = authUser.role === 'ADMIN' || authUser.role === 'SUPER_ADMIN';
  if (review.userId !== authUser.id && !isAdmin) {
    throw new ApiError(403, 'You can only delete your own review');
  }

  await prisma.review.update({ where: { id }, data: { isDeleted: true } });

  return { id };
};

export const ReviewService = {
  createReview,
  getAllReviews,
  getSingleReview,
  updateReview,
  softDeleteReview,
};
