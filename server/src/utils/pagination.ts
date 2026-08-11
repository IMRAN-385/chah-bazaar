export type IPaginationOptions = {
  page?: number | string;
  limit?: number | string;
  sortBy?: string;
  sortOrder?: string;
};

export type IPaginationResult = {
  page: number;
  limit: number;
  skip: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
};

const DEFAULT_SORT_BY = 'createdAt';

/**
 * Normalizes pagination query params into safe Prisma values.
 * Defaults: page=1, limit=10, sortBy=createdAt, sortOrder=desc.
 */
export const calculatePagination = (options: IPaginationOptions): IPaginationResult => {
  const page = Math.max(Number(options.page ?? 1) || 1, 1);
  const limit = Math.min(Math.max(Number(options.limit ?? 10) || 10, 1), 100);
  const skip = (page - 1) * limit;
  const sortOrder: 'asc' | 'desc' = options.sortOrder === 'asc' ? 'asc' : 'desc';
  const sortBy = options.sortBy || DEFAULT_SORT_BY;

  return { page, limit, skip, sortBy, sortOrder };
};
