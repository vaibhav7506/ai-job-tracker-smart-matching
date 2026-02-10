import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import multipart from '@fastify/multipart';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { matchingRoutes } from './routes/matching.js';
import { assistantRoutes } from './routes/assistant.js';
import { authRoutes } from './routes/auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

const fastify = Fastify({ logger: true });

fastify.register(cors, {
  origin: '*',
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Resume-Text'],
});
fastify.register(multipart);

// JWT auth (used by /api/auth/* and protected endpoints)
fastify.register(jwt, {
  secret: process.env.JWT_SECRET || 'dev-only-change-me',
});

fastify.decorate('authenticate', async (request: any, reply: any) => {
  try {
    await request.jwtVerify();
  } catch {
    return reply.status(401).send({ error: 'unauthorized' });
  }
});

// Register specialized routes
fastify.register(matchingRoutes, { prefix: '/api/jobs' });
fastify.register(assistantRoutes, { prefix: '/api/ai' });
fastify.register(authRoutes, { prefix: '/api/auth' });

export { fastify };

const start = async () => {
  try {
    const port = Number(process.env.PORT || 3001);
    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`🚀 Server ready at http://localhost:${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();