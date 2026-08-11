import { UserRole } from '@prisma/client';
import { Router } from 'express';
import auth from '../middlewares/auth';
import validateRequest from '../middlewares/validateRequest';
import { UserController } from '../services/user/user.controller';
import { updateUserValidationSchema } from '../services/user/user.validation';

const router = Router();

// GET /api/users — list users with filters (ADMIN, SUPER_ADMIN)
router.get('/', auth(UserRole.ADMIN, UserRole.SUPER_ADMIN), UserController.getAllUsers);

// GET /api/users/:id — single user (ADMIN, SUPER_ADMIN)
router.get('/:id', auth(UserRole.ADMIN, UserRole.SUPER_ADMIN), UserController.getSingleUser);

// PATCH /api/users/:id — update own profile / manage users (private)
router.patch(
  '/:id',
  auth(),
  validateRequest(updateUserValidationSchema),
  UserController.updateUser,
);

// DELETE /api/users/:id — soft delete (ADMIN, SUPER_ADMIN)
router.delete('/:id', auth(UserRole.ADMIN, UserRole.SUPER_ADMIN), UserController.softDeleteUser);

export default router;
