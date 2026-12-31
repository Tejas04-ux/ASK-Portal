import dotenv from 'dotenv';

dotenv.config();

const databaseUrl =
  process.env.DATABASE_URL ??
  'postgresql://postgres:postgres@localhost:5432/ask_db';

const sslEnabled =
  process.env.DATABASE_SSL === 'true' ||
  databaseUrl.includes('sslmode=require');

const corsOrigins = (process.env.CORS_ORIGIN ?? 'http://localhost:4200')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const nodeEnv = process.env.NODE_ENV ?? 'development';

const jwtSecret =
  process.env.JWT_SECRET ??
  (nodeEnv === 'development'
    ? 'ask-portal-local-development-secret-2026'
    : '');

if (jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must contain at least 32 characters.');
}

export const env = {
  host: process.env.HOST ?? '0.0.0.0',
  port: Number(process.env.PORT ?? 3000),
  nodeEnv,
  corsOrigins,
  databaseUrl,
  databaseSsl: sslEnabled,
  jwtSecret,
};