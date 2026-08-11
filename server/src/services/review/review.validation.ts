import { z } from 'zod';

export const createReviewValidationSchema = z.object({
  body: z.object({
    productId: z
      .string({ required_error: 'productId is required' })
      .min(1, 'productId is required'),
    rating: z
      .number({
        required_error: 'Rating is required',
        invalid_type_error: 'Rating must be a number',
      })
      .int('Rating must be an integer')
      .min(1, 'Rating must be at least 1')
      .max(5, 'Rating cannot exceed 5'),
    comment: z
      .string()
      .trim()
      .max(1000, 'Comment cannot exceed 1000 characters')
      .optional(),
  }),
});

export const updateReviewValidationSchema = z.object({
  body: z
    .object({
      rating: z
        .number()
        .int('Rating must be an integer')
        .min(1, 'Rating must be at least 1')
        .max(5, 'Rating cannot exceed 5')
        .optional(),
      comment: z.string().trim().max(1000, 'Comment cannot exceed 1000 characters').optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided to update',
    }),
});

export type TCreateReviewPayload = z.infer<typeof createReviewValidationSchema>['body'];
export type TUpdateReviewPayload = z.infer<typeof updateReviewValidationSchema>['body'];
