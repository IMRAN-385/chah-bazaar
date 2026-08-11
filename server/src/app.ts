import cors from 'cors';
import express, { Application, Request, Response } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import config from './config';
import globalErrorHandler from './middlewares/errorHandler';
import notFound from './middlewares/notFound';
import router from './routes';

const app: Application = express();

// ── Security & parsing middleware ───────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: config.clientUrl === '*' ? true : config.clientUrl.split(',').map((o) => o.trim()),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (config.nodeEnv === 'development') {
  app.use(morgan('dev'));
}

// ── Root & health check ─────────────────────────────────────────────────
app.get('/', (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'SCIC/EJP-13 REST API is running 🚀',
    stack: ['Express.js', 'TypeScript', 'Prisma ORM', 'PostgreSQL', 'JWT', 'bcrypt'],
    apiBase: '/api',
    modules: ['/api/auth', '/api/users', '/api/categories', '/api/products', '/api/reviews', '/api/orders'],
    documentation: '/api/docs',
  });
});

app.get('/health', (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Service is healthy',
    data: {
      status: 'ok',
      environment: config.nodeEnv,
      timestamp: new Date().toISOString(),
      uptimeInSeconds: Math.round(process.uptime()),
    },
  });
});

// Tiny in-app API documentation pointer (full docs live in API_DOCUMENTATION.md)
app.get('/api/docs', (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'API documentation',
    data: {
      fullDocumentation: 'See API_DOCUMENTATION.md in the repository root',
      baseUrl: '/api',
      auth: 'Send `Authorization: Bearer <token>` on protected endpoints',
      endpoints: {
        auth: ['POST /api/auth/register', 'POST /api/auth/login', 'GET /api/auth/me'],
        users: ['GET /api/users', 'GET /api/users/:id', 'PATCH /api/users/:id', 'DELETE /api/users/:id'],
        categories: [
          'POST /api/categories',
          'GET /api/categories',
          'GET /api/categories/:id',
          'PATCH /api/categories/:id',
          'DELETE /api/categories/:id',
        ],
        products: [
          'POST /api/products',
          'GET /api/products',
          'GET /api/products/:id',
          'PATCH /api/products/:id',
          'DELETE /api/products/:id',
        ],
        reviews: [
          'POST /api/reviews',
          'GET /api/reviews',
          'GET /api/reviews/:id',
          'PATCH /api/reviews/:id',
          'DELETE /api/reviews/:id',
        ],
        orders: [
          'POST /api/orders',
          'GET /api/orders',
          'GET /api/orders/:id',
          'PATCH /api/orders/:id/status',
          'DELETE /api/orders/:id',
        ],
      },
    },
  });
});

// ── API routes ──────────────────────────────────────────────────────────
app.use('/api', router);

// ── 404 + global error handling (always last) ───────────────────────────
app.use(notFound);
app.use(globalErrorHandler);

export default app;
