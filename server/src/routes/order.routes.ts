import { UserRole } from '@prisma/client';
import { Router } from 'express';
import auth from '../middlewares/auth';
import validateRequest from '../middlewares/validateRequest';
import { OrderController } from '../services/order/order.controller';
import {
  createOrderValidationSchema,
  updateOrderStatusValidationSchema,
} from '../services/order/order.validation';

const router = Router();

// POST /api/orders — place an order (private)
router.post(
  '/',
  auth(),
  validateRequest(createOrderValidationSchema),
  OrderController.createOrder,
);

// GET /api/orders — my orders (user) / all orders (admin)
router.get('/', auth(), OrderController.getAllOrders);

// GET /api/orders/:id — single order (owner or admin)
router.get('/:id', auth(), OrderController.getSingleOrder);

// PATCH /api/orders/:id/status — update order status (ADMIN, SUPER_ADMIN)
router.patch(
  '/:id/status',
  auth(UserRole.ADMIN, UserRole.SUPER_ADMIN),
  validateRequest(updateOrderStatusValidationSchema),
  OrderController.updateOrderStatus,
);

// DELETE /api/orders/:id — soft delete/cancel order (owner or admin)
router.delete('/:id', auth(), OrderController.softDeleteOrder);

export default router;
