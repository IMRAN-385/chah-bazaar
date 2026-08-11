import { UserRole } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import ApiError from '../utils/ApiError';
import catchAsync from '../utils/catchAsync';
import { verifyToken } from '../utils/jwt';

/**
 * JWT authentication + role-based authorization guard.
 *
 * Usage:
 *   auth()                        → any logged-in user
 *   auth(UserRole.ADMIN)          → ADMIN only
 *   auth(UserRole.ADMIN, UserRole.SUPER_ADMIN) → ADMIN or SUPER_ADMIN
 */
const auth =
  (...roles: UserRole[]) =>
  catchAsync(async (req: Request, _res: Response, next: NextFunction) => {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
      throw new ApiError(401, 'Unauthorized! Access token is missing');
    }

    const token = header.split(' ')[1];
    if (!token) {
      throw new ApiError(401, 'Unauthorized! Access token is missing');
    }

    let payload;
    try {
      payload = verifyToken(token);
    } catch {
      throw new ApiError(401, 'Unauthorized! Access token is invalid or expired');
    }

    if (roles.length > 0 && !roles.includes(payload.role)) {
      throw new ApiError(403, 'Forbidden! You are not permitted to access this resource');
    }

    req.user = {
      id: payload.id,
      name: payload.name,
      email: payload.email,
      role: payload.role,
    };

    next();
  });

export default auth;
