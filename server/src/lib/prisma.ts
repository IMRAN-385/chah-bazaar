import { PrismaClient } from '@prisma/client';
import config from '../config';

/**
 * Single shared PrismaClient instance for the whole application.
 * Re-using one client avoids exhausting the database connection pool.
 */
const prisma = new PrismaClient({
  log: config.nodeEnv === 'development' ? ['warn', 'error'] : ['error'],
});

export default prisma;
