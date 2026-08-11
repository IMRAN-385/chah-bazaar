import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });

const config = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 5000),
  databaseUrl: process.env.DATABASE_URL ?? '',
  clientUrl: process.env.CLIENT_URL ?? '*',
  jwt: {
    secret: process.env.JWT_SECRET ?? 'insecure_default_secret_change_me',
    expiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  },
  bcryptSaltRounds: Number(process.env.BCRYPT_SALT_ROUNDS ?? 12),
};

export default config;
