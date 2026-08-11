import { Prisma } from '@prisma/client';

/**
 * Shared "safe" user projection — the password field is NEVER exposed.
 * Re-used by every service that returns user data (no duplicated code).
 */
export const userSafeSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  status: true,
  contactNo: true,
  profileImage: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export type TSafeUser = Prisma.UserGetPayload<{ select: typeof userSafeSelect }>;
