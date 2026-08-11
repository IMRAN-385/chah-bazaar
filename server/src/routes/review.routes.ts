import { Router } from 'express';
import auth from '../middlewares/auth';
import validateRequest from '../middlewares/validateRequest';
import { ReviewController } from '../services/review/review.controller';
import {
  createReviewValidationSchema,
  updateReviewValidationSchema,
} from '../services/review/review.validation';

const router = Router();

// POST /api/reviews — create review (private)
router.post(
  '/',
  auth(),
  validateRequest(createReviewValidationSchema),
  ReviewController.createReview,
);

// GET /api/reviews — list reviews, filter by productId/rating (public)
router.get('/', ReviewController.getAllReviews);

// GET /api/reviews/:id — single review (public)
router.get('/:id', ReviewController.getSingleReview);

// PATCH /api/reviews/:id — update own review (private)
router.patch(
  '/:id',
  auth(),
  validateRequest(updateReviewValidationSchema),
  ReviewController.updateReview,
);

// DELETE /api/reviews/:id — soft delete own review (private; admins can delete any)
router.delete('/:id', auth(), ReviewController.softDeleteReview);

export default router;
