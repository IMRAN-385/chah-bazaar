import { Router } from 'express';
import authRoutes from './auth.routes';
import categoryRoutes from './category.routes';
import orderRoutes from './order.routes';
import productRoutes from './product.routes';
import reviewRoutes from './review.routes';
import userRoutes from './user.routes';

const router = Router();

const moduleRoutes = [
  { path: '/auth', route: authRoutes },
  { path: '/users', route: userRoutes },
  { path: '/categories', route: categoryRoutes },
  { path: '/products', route: productRoutes },
  { path: '/reviews', route: reviewRoutes },
  { path: '/orders', route: orderRoutes },
];

moduleRoutes.forEach(({ path, route }) => router.use(path, route));

export default router;
