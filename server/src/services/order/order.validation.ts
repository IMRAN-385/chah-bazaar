import { OrderStatus } from '@prisma/client';
import { z } from 'zod';

export const createOrderValidationSchema = z.object({
  body: z.object({
    items: z
      .array(
        z.object({
          productId: z.string({ required_error: 'productId is required' }).min(1, 'productId is required'),
          quantity: z
            .number({
              required_error: 'Quantity is required',
              invalid_type_error: 'Quantity must be a number',
            })
            .int('Quantity must be an integer')
            .min(1, 'Quantity must be at least 1')
            .max(100, 'Quantity cannot exceed 100 per item'),
        }),
      )
      .min(1, 'An order must contain at least one item'),
  }),
});

export const updateOrderStatusValidationSchema = z.object({
  body: z.object({
    status: z.nativeEnum(OrderStatus, { errorMap: () => ({ message: 'Invalid order status' }) }),
  }),
});

export type TCreateOrderPayload = z.infer<typeof createOrderValidationSchema>['body'];
export type TUpdateOrderStatusPayload = z.infer<typeof updateOrderStatusValidationSchema>['body'];
