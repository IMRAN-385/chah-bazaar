import { UserRole } from '@prisma/client';
import { Router } from 'express';
import auth from '../middlewares/auth';
import validateRequest from '../middlewares/validateRequest';
import { CategoryController } from '../services/category/category.controller';
import {
  createCategoryValidationSchema,
  updateCategoryValidationSchema,
} from '../services/category/category.validation';

const router = Router();

// POST /api/categories — create category (ADMIN, SUPER_ADMIN)
router.post(
  '/',
  auth(UserRole.ADMIN, UserRole.SUPER_ADMIN),
  validateRequest(createCategoryValidationSchema),
  CategoryController.createCategory,
);

// GET /api/categories — list categories (public)
router.get('/', CategoryController.getAllCategories);

// GET /api/categories/:id — single category with products (public)
router.get('/:id', CategoryController.getSingleCategory);

// PATCH /api/categories/:id — update category (ADMIN, SUPER_ADMIN)
router.patch(
  '/:id',
  auth(UserRole.ADMIN, UserRole.SUPER_ADMIN),
  validateRequest(updateCategoryValidationSchema),
  CategoryController.updateCategory,
);

// DELETE /api/categories/:id — soft delete (ADMIN, SUPER_ADMIN)
router.delete(
  '/:id',
  auth(UserRole.ADMIN, UserRole.SUPER_ADMIN),
  CategoryController.softDeleteCategory,
);

export default router;
