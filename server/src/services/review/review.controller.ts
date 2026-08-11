import { Request, Response } from 'express';
import catchAsync from '../../utils/catchAsync';
import pick from '../../utils/pick';
import sendResponse from '../../utils/sendResponse';
import { ReviewService, TReviewQuery } from './review.service';

const createReview = catchAsync(async (req: Request, res: Response) => {
  const result = await ReviewService.createReview(req.user!.id, req.body);
  sendResponse(res, {
    statusCode: 201,
    message: 'Review created successfully',
    data: result,
  });
});

const getAllReviews = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query as Record<string, string>, [
    'productId',
    'rating',
    'page',
    'limit',
    'sortBy',
    'sortOrder',
  ]);

  const result = await ReviewService.getAllReviews(filters as TReviewQuery);

  sendResponse(res, {
    statusCode: 200,
    message: 'Reviews retrieved successfully',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleReview = catchAsync(async (req: Request, res: Response) => {
  const result = await ReviewService.getSingleReview(req.params.id);
  sendResponse(res, {
    statusCode: 200,
    message: 'Review retrieved successfully',
    data: result,
  });
});

const updateReview = catchAsync(async (req: Request, res: Response) => {
  const result = await ReviewService.updateReview(req.params.id, req.body, req.user!.id);
  sendResponse(res, {
    statusCode: 200,
    message: 'Review updated successfully',
    data: result,
  });
});

const softDeleteReview = catchAsync(async (req: Request, res: Response) => {
  const result = await ReviewService.softDeleteReview(req.params.id, req.user!);
  sendResponse(res, {
    statusCode: 200,
    message: 'Review deleted successfully',
    data: result,
  });
});

export const ReviewController = {
  createReview,
  getAllReviews,
  getSingleReview,
  updateReview,
  softDeleteReview,
};
