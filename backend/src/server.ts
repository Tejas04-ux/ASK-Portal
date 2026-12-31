import Fastify from 'fastify';
import cors from '@fastify/cors';
import fastifyJwt from '@fastify/jwt';

import { env } from './config/env.js';
import { closeDatabasePool } from './db/pool.js';
import { healthRoutes } from './routes/health.js';
import { authRoutes } from './modules/auth/auth.routes.js';

const app = Fastify({
  logger: true,
});

// CORS configuration
await app.register(cors, {
  origin: env.corsOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});

// JWT authentication
await app.register(fastifyJwt, {
  secret: env.jwtSecret,
});

await app.register(healthRoutes);
await app.register(authRoutes, { prefix: '/api/auth' });

app.get('/', async () => ({
  name: 'ASK API',
  status: 'running',
}));

const shutdown = async (signal: string) => {
  app.log.info(`Received ${signal}, shutting down...`);
  try {
    await app.close();
    await closeDatabasePool();
    process.exit(0);
  } catch (err) {
    app.log.error(err, 'Error during shutdown');
    process.exit(1);
  }
};

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));

try {
  await app.listen({ host: env.host, port: env.port });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
