import { z } from 'zod';

const categoryBodySchema = z.object({
  title: z
    .string({ required_error: 'Category title is required' })
    .trim()
    .min(2, 'Title must be at least 2 characters long')
    .max(100, 'Title cannot exceed 100 characters'),
  description: z.string().trim().max(1000, 'Description cannot exceed 1000 characters').optional(),
  image: z.string().url('Image must be a valid URL').optional(),
  isActive: z.boolean({ invalid_type_error: 'isActive must be a boolean' }).optional(),
});

export const createCategoryValidationSchema = z.object({ body: categoryBodySchema });

export const updateCategoryValidationSchema = z.object({
  body: categoryBodySchema.partial().refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided to update',
  }),
});

export type TCategoryPayload = z.infer<typeof createCategoryValidationSchema>['body'];
export type TUpdateCategoryPayload = z.infer<typeof updateCategoryValidationSchema>['body'];
