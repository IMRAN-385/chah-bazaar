import { Server } from 'http';
import app from './app';
import config from './config';
import prisma from './lib/prisma';

let server: Server;

const bootstrap = (): void => {
  try {
    server = app.listen(config.port, () => {
      console.log(`🚀 Server running on port ${config.port} [${config.nodeEnv}]`);
      console.log(`📚 Health check: http://localhost:${config.port}/health`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

const shutdown = (signal: string): void => {
  console.log(`\n${signal} received — shutting down gracefully...`);
  if (server) {
    server.close(() => {
      prisma
        .$disconnect()
        .catch((error) => console.error('Error disconnecting Prisma:', error))
        .finally(() => process.exit(0));
    });
  }
  // Force-exit safety net if connections refuse to drain
  setTimeout(() => process.exit(1), 10_000).unref();
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('unhandledRejection', (reason: unknown) => {
  console.error('💥 Unhandled Rejection:', reason);
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});

process.on('uncaughtException', (error: Error) => {
  console.error('💥 Uncaught Exception:', error);
  process.exit(1);
});

bootstrap();
