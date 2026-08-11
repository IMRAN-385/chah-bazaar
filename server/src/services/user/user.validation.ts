import { UserRole, UserStatus } from '@prisma/client';
import { z } from 'zod';

export const updateUserValidationSchema = z.object({
  body: z
    .object({
      name: z
        .string()
        .trim()
        .min(2, 'Name must be at least 2 characters long')
        .max(100, 'Name cannot exceed 100 characters')
        .optional(),
      contactNo: z
        .string()
        .regex(/^\+?[0-9]{7,15}$/, 'Contact number must be 7 to 15 digits')
        .optional(),
      profileImage: z.string().url('Profile image must be a valid URL').optional(),
      password: z
        .string()
        .min(6, 'Password must be at least 6 characters long')
        .max(100, 'Password cannot exceed 100 characters')
        .optional(),
      role: z.nativeEnum(UserRole, { errorMap: () => ({ message: 'Invalid user role' }) }).optional(),
      status: z
        .nativeEnum(UserStatus, { errorMap: () => ({ message: 'Invalid user status' }) })
        .optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided to update',
    }),
});

export type TUpdateUserPayload = z.infer<typeof updateUserValidationSchema>['body'];
