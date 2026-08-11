import { UserRole } from '@prisma/client';
import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';
import config from '../config';

export type TTokenPayload = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

/** Signs a JWT access token for an authenticated user. */
export const signToken = (payload: TTokenPayload): string =>
  jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  } as SignOptions);

/** Verifies a JWT and returns its decoded payload (throws when invalid). */
export const verifyToken = (token: string): TTokenPayload & JwtPayload =>
  jwt.verify(token, config.jwt.secret) as TTokenPayload & JwtPayload;
