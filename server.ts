/**
 * Vercel entry point: Fastify app + static frontend.
 * Run with: vercel dev (or deploy to Vercel)
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import multipart from '@fastify/multipart';
import fastifyStatic from '@fastify/static';
import { matchingRoutes } from './backend/src/routes/matching.js';
import { assistantRoutes } from './backend/src/routes/assistant.js';
import { authRoutes } from './backend/src/routes/auth.js';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config({ path: path.resolve(__dirname, 'backend/.env') });
dotenv.config();

const fastify = Fastify({ logger: true });

fastify.register(cors, {
  origin: '*',
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Resume-Text'],
});
fastify.register(multipart);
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

fastify.register(matchingRoutes, { prefix: '/api/jobs' });
fastify.register(assistantRoutes, { prefix: '/api/ai' });
fastify.register(authRoutes, { prefix: '/api/auth' });

// Serve static frontend (for Vercel: frontend/dist)
const distPath = path.resolve(__dirname, 'frontend/dist');
fastify.register(fastifyStatic, {
  root: distPath,
  prefix: '/',
});
fastify.setNotFoundHandler((_request, reply) => {
  reply.sendFile('index.html');
});

fastify.listen({ port: Number(process.env.PORT || 3000) });
