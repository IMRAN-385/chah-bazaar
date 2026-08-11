import { ProductStatus } from '@prisma/client';
import { z } from 'zod';

const productBodySchema = z.object({
  name: z
    .string({ required_error: 'Product name is required' })
    .trim()
    .min(2, 'Product name must be at least 2 characters long')
    .max(200, 'Product name cannot exceed 200 characters'),
  description: z
    .string()
    .trim()
    .max(5000, 'Description cannot exceed 5000 characters')
    .optional(),
  price: z
    .number({
      required_error: 'Price is required',
      invalid_type_error: 'Price must be a number',
    })
    .positive('Price must be greater than 0'),
  stock: z
    .number({
      required_error: 'Stock is required',
      invalid_type_error: 'Stock must be a number',
    })
    .int('Stock must be an integer')
    .min(0, 'Stock cannot be negative'),
  image: z.string().url('Image must be a valid URL').optional().nullable(),
  categoryId: z
    .string({ required_error: 'categoryId is required' })
    .min(1, 'categoryId is required'),
  status: z
    .nativeEnum(ProductStatus, { errorMap: () => ({ message: 'Invalid product status' }) })
    .optional(),
});

export const createProductValidationSchema = z.object({ body: productBodySchema });

export const updateProductValidationSchema = z.object({
  body: productBodySchema.partial().refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided to update',
  }),
});

export type TProductPayload = z.infer<typeof createProductValidationSchema>['body'];
export type TUpdateProductPayload = z.infer<typeof updateProductValidationSchema>['body'];
