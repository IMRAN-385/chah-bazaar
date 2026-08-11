import bcrypt from 'bcrypt';
import prisma from '../../lib/prisma';
import config from '../../config';
import ApiError from '../../utils/ApiError';
import { signToken } from '../../utils/jwt';
import { userSafeSelect } from '../../utils/userSelect';
import { TLoginPayload, TRegisterPayload } from './auth.validation';

/**
 * Registers a new USER account.
 * Passwords are hashed with bcrypt before being persisted.
 * If the email belongs to a soft-deleted account, the account is revived.
 */
const registerUser = async (payload: TRegisterPayload) => {
  const existing = await prisma.user.findUnique({ where: { email: payload.email } });

  if (existing && !existing.isDeleted) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const hashedPassword = await bcrypt.hash(payload.password, config.bcryptSaltRounds);

  const user = existing
    ? await prisma.user.update({
        where: { id: existing.id },
        data: {
          name: payload.name,
          password: hashedPassword,
          contactNo: payload.contactNo,
          profileImage: payload.profileImage,
          role: 'USER',
          status: 'ACTIVE',
          isDeleted: false,
        },
        select: userSafeSelect,
      })
    : await prisma.user.create({
        data: {
          name: payload.name,
          email: payload.email,
          password: hashedPassword,
          contactNo: payload.contactNo,
          profileImage: payload.profileImage,
        },
        select: userSafeSelect,
      });

  const token = signToken({ id: user.id, name: user.name, email: user.email, role: user.role });

  return { token, user };
};

/** Verifies credentials and issues a JWT access token. */
const loginUser = async (payload: TLoginPayload) => {
  const user = await prisma.user.findUnique({ where: { email: payload.email } });

  if (!user || user.isDeleted) {
    throw new ApiError(404, 'No account found with this email');
  }

  if (user.status === 'BLOCKED' || user.status === 'INACTIVE') {
    throw new ApiError(403, `Your account is ${user.status.toLowerCase()}. Please contact support`);
  }

  const isPasswordValid = await bcrypt.compare(payload.password, user.password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid credentials');
  }

  const token = signToken({ id: user.id, name: user.name, email: user.email, role: user.role });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      contactNo: user.contactNo,
      profileImage: user.profileImage,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
  };
};

/** Returns the profile of the currently authenticated user. */
const getMyProfile = async (id: string) => {
  const user = await prisma.user.findFirst({
    where: { id, isDeleted: false },
    select: {
      ...userSafeSelect,
      _count: { select: { reviews: true, orders: true } },
    },
  });

  if (!user) {
    throw new ApiError(404, 'User account not found');
  }

  return user;
};

export const AuthService = {
  registerUser,
  loginUser,
  getMyProfile,
};
