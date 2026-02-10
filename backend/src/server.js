import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import dotenv from 'dotenv';
// FIX: Add .js extension so Node can resolve these modules
import { matchingRoutes } from './routes/matching.js';
import { assistantRoutes } from './routes/assistant.js';
import { authRoutes } from './routes/auth.js';
dotenv.config();
const fastify = Fastify({ logger: true });
// Register CORS for the React frontend
fastify.register(cors, {
    origin: '*',
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Resume-Text'],
});
// JWT auth (used by /api/auth/* and protected endpoints)
fastify.register(jwt, {
    secret: process.env.JWT_SECRET || 'dev-only-change-me',
});
fastify.decorate('authenticate', async (request, reply) => {
    try {
        await request.jwtVerify();
    }
    catch {
        return reply.status(401).send({ error: 'unauthorized' });
    }
});
// Register specialized routes
fastify.register(matchingRoutes, { prefix: '/api/jobs' });
fastify.register(assistantRoutes, { prefix: '/api/ai' });
fastify.register(authRoutes, { prefix: '/api/auth' });
const start = async () => {
    try {
        // host: '0.0.0.0' is great for Docker/local network access
        const port = Number(process.env.PORT || 3001);
        await fastify.listen({ port, host: '0.0.0.0' });
        console.log(`🚀 Server ready at http://localhost:${port}`);
    }
    catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
};
start();
//# sourceMappingURL=server.js.map