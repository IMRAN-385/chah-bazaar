import { Prisma } from '@prisma/client';
import prisma from '../../lib/prisma';
import ApiError from '../../utils/ApiError';
import { calculatePagination, IPaginationOptions } from '../../utils/pagination';
import { TCategoryPayload, TUpdateCategoryPayload } from './category.validation';

export type TCategoryQuery = IPaginationOptions & {
  searchTerm?: string;
  isActive?: string;
};

/** Creates a new category (title must be unique). */
const createCategory = async (payload: TCategoryPayload) => {
  const exists = await prisma.category.findUnique({ where: { title: payload.title } });

  if (exists) {
    throw new ApiError(409, 'A category with this title already exists');
  }

  return prisma.category.create({ data: payload });
};

/** Lists categories with search and pagination (public). */
const getAllCategories = async (query: TCategoryQuery) => {
  const { searchTerm, isActive } = query;
  const { page, limit, skip, sortBy, sortOrder } = calculatePagination(query);

  const where: Prisma.CategoryWhereInput = { isDeleted: false };

  if (isActive !== undefined) {
    where.isActive = isActive === 'true';
  }
  if (searchTerm) {
    where.OR = [
      { title: { contains: searchTerm, mode: 'insensitive' } },
      { description: { contains: searchTerm, mode: 'insensitive' } },
    ];
  }

  const [total, categories] = await Promise.all([
    prisma.category.count({ where }),
    prisma.category.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder } as Prisma.CategoryOrderByWithRelationInput,
      include: {
        _count: { select: { products: { where: { isDeleted: false } } } },
      },
    }),
  ]);

  return {
    meta: { page, limit, total, totalPage: Math.ceil(total / limit) },
    data: categories,
  };
};

/** Fetches one category with its active products. */
const getSingleCategory = async (id: string) => {
  const category = await prisma.category.findFirst({
    where: { id, isDeleted: false },
    include: {
      products: {
        where: { isDeleted: false },
        select: { id: true, name: true, price: true, stock: true, image: true, status: true },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!category) {
    throw new ApiError(404, 'Category not found');
  }

  return category;
};

/** Partially updates a category. */
const updateCategory = async (id: string, payload: TUpdateCategoryPayload) => {
  const category = await prisma.category.findFirst({ where: { id, isDeleted: false } });

  if (!category) {
    throw new ApiError(404, 'Category not found');
  }

  if (payload.title && payload.title !== category.title) {
    const titleTaken = await prisma.category.findUnique({ where: { title: payload.title } });
    if (titleTaken) {
      throw new ApiError(409, 'A category with this title already exists');
    }
  }

  return prisma.category.update({ where: { id }, data: payload });
};

/** Soft-deletes a category. Refused while active products still reference it. */
const softDeleteCategory = async (id: string) => {
  const category = await prisma.category.findFirst({ where: { id, isDeleted: false } });

  if (!category) {
    throw new ApiError(404, 'Category not found');
  }

  const activeProducts = await prisma.product.count({
    where: { categoryId: id, isDeleted: false },
  });

  if (activeProducts > 0) {
    throw new ApiError(
      400,
      `Cannot delete this category: ${activeProducts} active product(s) still belong to it. Delete the products first.`,
    );
  }

  await prisma.category.update({ where: { id }, data: { isDeleted: true, isActive: false } });

  return { id };
};

export const CategoryService = {
  createCategory,
  getAllCategories,
  getSingleCategory,
  updateCategory,
  softDeleteCategory,
};
