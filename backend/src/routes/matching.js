import { calculateMatchScore } from '../services/scorer.js';
import { fetchAdzunaJobs } from '../services/jobService.js'; // This will now work
import crypto from 'node:crypto';
import { readDb, writeDb } from '../lib/db.js';
export async function matchingRoutes(fastify) {
    const tryGetUserId = async (request) => {
        // Optional auth: if a Bearer token is present and valid, we use it.
        const authHeader = request.headers?.authorization;
        if (typeof authHeader !== 'string' || !authHeader.toLowerCase().startsWith('bearer ')) {
            return null;
        }
        try {
            await request.jwtVerify();
            return request.user?.sub ?? null;
        }
        catch {
            return null;
        }
    };
    fastify.get('/feed', async (request, reply) => {
        const { role, location } = request.query;
        // Get resume text if available (passed from frontend or stored for the authed user)
        const headerResume = request.headers['x-resume-text'];
        let resumeText = typeof headerResume === 'string' ? headerResume : '';
        if (!resumeText) {
            const userId = await tryGetUserId(request);
            if (userId) {
                const db = await readDb();
                const user = db.users.find((u) => u.id === userId);
                resumeText = user?.resumeText || '';
            }
        }
        try {
            // 1. Fetch real data from Adzuna
            const rawJobs = await fetchAdzunaJobs(role || 'Developer', location || 'India');
            // 2. Add AI Match Scores
            const scoredJobs = await Promise.all(rawJobs.map(async (job) => {
                const match = resumeText
                    ? await calculateMatchScore(resumeText, job.description)
                    : { score: 0, explanation: 'Upload your resume to see a match score' };
                return {
                    ...job,
                    score: match.score,
                    explanation: match.explanation
                };
            }));
            return reply.send({ jobs: scoredJobs });
        }
        catch (error) {
            return reply.status(500).send({ error: "Failed to load jobs" });
        }
    });
    // Save resume text (used for AI scoring)
    fastify.post('/resume', async (request, reply) => {
        const { resumeText, email } = request.body;
        if (typeof resumeText !== 'string') {
            return reply.status(400).send({ error: 'resumeText is required' });
        }
        const userId = await tryGetUserId(request);
        const db = await readDb();
        let user = null;
        if (userId) {
            user = db.users.find((u) => u.id === userId);
        }
        else if (typeof email === 'string') {
            const emailNorm = email.trim().toLowerCase();
            user = db.users.find((u) => u.email.trim().toLowerCase() === emailNorm);
        }
        if (!user) {
            return reply.status(401).send({ error: 'unauthorized' });
        }
        user.resumeText = resumeText;
        await writeDb(db);
        return reply.send({ ok: true });
    });
    // Persist applications (so "My Tracker" survives refresh)
    fastify.get('/applications', { preHandler: fastify.authenticate }, async (request, reply) => {
        const authUser = request.user;
        if (!authUser?.sub)
            return reply.status(401).send({ error: 'unauthorized' });
        const db = await readDb();
        const applications = db.applications.filter((a) => a.userId === authUser.sub);
        return reply.send({ applications });
    });
    fastify.post('/applications', { preHandler: fastify.authenticate }, async (request, reply) => {
        const authUser = request.user;
        if (!authUser?.sub)
            return reply.status(401).send({ error: 'unauthorized' });
        const { jobId, jobTitle, company, status, timestamp, redirect_url } = request.body;
        if (typeof jobId !== 'string' || typeof jobTitle !== 'string' || typeof company !== 'string') {
            return reply.status(400).send({ error: 'jobId, jobTitle, company are required' });
        }
        if (typeof status !== 'string') {
            return reply.status(400).send({ error: 'status is required' });
        }
        const db = await readDb();
        const app = {
            id: crypto.randomUUID(),
            userId: authUser.sub,
            jobId,
            jobTitle,
            company,
            status,
            timestamp: typeof timestamp === 'string' ? timestamp : new Date().toISOString(),
        };
        if (typeof redirect_url === 'string') {
            app.redirect_url = redirect_url;
        }
        db.applications.push(app);
        await writeDb(db);
        return reply.send({ application: app });
    });
}
//# sourceMappingURL=matching.js.map