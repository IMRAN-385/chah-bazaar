import { Prisma, UserRole, UserStatus } from '@prisma/client';
import bcrypt from 'bcrypt';
import config from '../../config';
import prisma from '../../lib/prisma';
import ApiError from '../../utils/ApiError';
import { calculatePagination, IPaginationOptions } from '../../utils/pagination';
import { userSafeSelect } from '../../utils/userSelect';
import { TUpdateUserPayload } from './user.validation';

export type TUserQuery = IPaginationOptions & {
  searchTerm?: string;
  role?: string;
  status?: string;
};

/**
 * Lists users with search, filtering and pagination.
 * searchTerm matches name or email (case-insensitive).
 */
const getAllUsers = async (query: TUserQuery) => {
  const { searchTerm, role, status } = query;
  const { page, limit, skip, sortBy, sortOrder } = calculatePagination(query);

  const where: Prisma.UserWhereInput = { isDeleted: false };

  if (role) {
    where.role = role as UserRole;
  }
  if (status) {
    where.status = status as UserStatus;
  }
  if (searchTerm) {
    where.OR = [
      { name: { contains: searchTerm, mode: 'insensitive' } },
      { email: { contains: searchTerm, mode: 'insensitive' } },
    ];
  }

  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder } as Prisma.UserOrderByWithRelationInput,
      select: userSafeSelect,
    }),
  ]);

  return {
    meta: { page, limit, total, totalPage: Math.ceil(total / limit) },
    data: users,
  };
};

/** Fetches one user by id (password never included). */
const getSingleUser = async (id: string) => {
  const user = await prisma.user.findFirst({
    where: { id, isDeleted: false },
    select: {
      ...userSafeSelect,
      _count: { select: { reviews: true, orders: true } },
    },
  });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  return user;
};

/**
 * Updates a user.
 * - Any authenticated user may update their own basic fields.
 * - Only ADMIN/SUPER_ADMIN may change `status`.
 * - Only SUPER_ADMIN may change `role` (and never of another SUPER_ADMIN).
 */
const updateUser = async (id: string, payload: TUpdateUserPayload, authUser: NonNullable<Express.Request['user']>) => {
  const user = await prisma.user.findFirst({ where: { id, isDeleted: false } });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const isAdmin = authUser.role === 'ADMIN' || authUser.role === 'SUPER_ADMIN';

  if ((payload.role || payload.status) && !isAdmin) {
    throw new ApiError(403, 'Only ADMIN or SUPER_ADMIN can change role or status');
  }

  if (payload.role && authUser.role !== 'SUPER_ADMIN') {
    throw new ApiError(403, 'Only SUPER_ADMIN can change user roles');
  }

  if (user.role === 'SUPER_ADMIN' && (payload.role || payload.status)) {
    throw new ApiError(403, 'The role/status of a SUPER_ADMIN cannot be changed');
  }

  const data: Prisma.UserUpdateInput = {
    name: payload.name,
    contactNo: payload.contactNo,
    profileImage: payload.profileImage,
    role: payload.role,
    status: payload.status,
  };

  if (payload.password) {
    data.password = await bcrypt.hash(payload.password, config.bcryptSaltRounds);
  }

  return prisma.user.update({
    where: { id },
    data,
    select: userSafeSelect,
  });
};

/** Soft-deletes a user (record is kept, isDeleted=true). */
const softDeleteUser = async (id: string) => {
  const user = await prisma.user.findFirst({ where: { id, isDeleted: false } });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (user.role === 'SUPER_ADMIN') {
    throw new ApiError(403, 'A SUPER_ADMIN account cannot be deleted');
  }

  await prisma.user.update({
    where: { id },
    data: { isDeleted: true, status: 'INACTIVE' },
  });

  return { id };
};

export const UserService = {
  getAllUsers,
  getSingleUser,
  updateUser,
  softDeleteUser,
};
