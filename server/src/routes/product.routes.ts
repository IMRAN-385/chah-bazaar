import { UserRole } from '@prisma/client';
import { Router } from 'express';
import auth from '../middlewares/auth';
import validateRequest from '../middlewares/validateRequest';
import { ProductController } from '../services/product/product.controller';
import {
  createProductValidationSchema,
  updateProductValidationSchema,
} from '../services/product/product.validation';

const router = Router();

// POST /api/products — create product (ADMIN, SUPER_ADMIN)
router.post(
  '/',
  auth(UserRole.ADMIN, UserRole.SUPER_ADMIN),
  validateRequest(createProductValidationSchema),
  ProductController.createProduct,
);

// GET /api/products — list/search products (public)
router.get('/', ProductController.getAllProducts);

// GET /api/products/:id — product details with reviews (public)
router.get('/:id', ProductController.getSingleProduct);

// PATCH /api/products/:id — update product (ADMIN, SUPER_ADMIN)
router.patch(
  '/:id',
  auth(UserRole.ADMIN, UserRole.SUPER_ADMIN),
  validateRequest(updateProductValidationSchema),
  ProductController.updateProduct,
);

// DELETE /api/products/:id — soft delete (ADMIN, SUPER_ADMIN)
router.delete(
  '/:id',
  auth(UserRole.ADMIN, UserRole.SUPER_ADMIN),
  ProductController.softDeleteProduct,
);

export default router;
