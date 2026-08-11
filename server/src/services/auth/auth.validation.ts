import { z } from 'zod';

export const registerValidationSchema = z.object({
  body: z.object({
    name: z
      .string({ required_error: 'Name is required' })
      .trim()
      .min(2, 'Name must be at least 2 characters long')
      .max(100, 'Name cannot exceed 100 characters'),
    email: z
      .string({ required_error: 'Email is required' })
      .email('Invalid email address')
      .toLowerCase(),
    password: z
      .string({ required_error: 'Password is required' })
      .min(6, 'Password must be at least 6 characters long')
      .max(100, 'Password cannot exceed 100 characters'),
    contactNo: z
      .string()
      .regex(/^\+?[0-9]{7,15}$/, 'Contact number must be 7 to 15 digits')
      .optional(),
    profileImage: z.string().url('Profile image must be a valid URL').optional(),
  }),
});

export const loginValidationSchema = z.object({
  body: z.object({
    email: z
      .string({ required_error: 'Email is required' })
      .email('Invalid email address')
      .toLowerCase(),
    password: z.string({ required_error: 'Password is required' }).min(1, 'Password is required'),
  }),
});

export type TRegisterPayload = z.infer<typeof registerValidationSchema>['body'];
export type TLoginPayload = z.infer<typeof loginValidationSchema>['body'];
