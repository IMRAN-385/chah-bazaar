import { UserRole } from '@prisma/client';

declare global {
  namespace Express {
    interface Request {
      /** Populated by the `auth` middleware after verifying the JWT. */
      user?: {
        id: string;
        name: string;
        email: string;
        role: UserRole;
      };
    }
  }
}

export {};
