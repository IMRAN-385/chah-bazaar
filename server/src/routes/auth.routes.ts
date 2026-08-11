import { Router } from 'express';
import auth from '../middlewares/auth';
import validateRequest from '../middlewares/validateRequest';
import { AuthController } from '../services/auth/auth.controller';
import {
  loginValidationSchema,
  registerValidationSchema,
} from '../services/auth/auth.validation';

const router = Router();

// POST /api/auth/register — create a new account (public)
router.post(
  '/register',
  validateRequest(registerValidationSchema),
  AuthController.registerUser,
);

// POST /api/auth/login — authenticate and receive a JWT (public)
router.post('/login', validateRequest(loginValidationSchema), AuthController.loginUser);

// GET /api/auth/me — current user's profile (private)
router.get('/me', auth(), AuthController.getMyProfile);

export default router;
