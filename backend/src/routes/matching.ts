import type { FastifyInstance } from 'fastify';
import { calculateMatchScore } from '../services/scorer.js';
import { fetchAdzunaJobs } from '../services/jobService.js';
import { extractResumeText, isAllowedFile } from '../lib/resumeParser.js';
import crypto from 'node:crypto';
import { readDb, writeDb } from '../lib/db.js';

export async function matchingRoutes(fastify: FastifyInstance) {
  const tryGetUserId = async (request: any): Promise<string | null> => {
    // Optional auth: if a Bearer token is present and valid, we use it.
    const authHeader = request.headers?.authorization;
    if (typeof authHeader !== 'string' || !authHeader.toLowerCase().startsWith('bearer ')) {
      return null;
    }
    try {
      await request.jwtVerify();
      return request.user?.sub ?? null;
    } catch {
      return null;
    }
  };

  fastify.get('/feed', async (request, reply) => {
    const { role, location } = request.query as any;
    
    // Get resume text if available (passed from frontend or stored for the authed user)
    const headerResume = request.headers['x-resume-text'];
    let resumeText = typeof headerResume === 'string' ? headerResume : '';
    if (!resumeText) {
      const userId = await tryGetUserId(request as any);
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
      const scoredJobs = await Promise.all(rawJobs.map(async (job: any) => {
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
    } catch (error) {
      return reply.status(500).send({ error: "Failed to load jobs" });
    }
  });

  // Save resume (file upload or text) for AI scoring
  fastify.post('/resume', async (request, reply) => {
    const userId = await tryGetUserId(request as any);
    const db = await readDb();

    let user = null as any;
    if (userId) {
      user = db.users.find((u) => u.id === userId);
    }
    if (!user) {
      return reply.status(401).send({ error: 'unauthorized' });
    }

    let resumeText = '';
    const contentType = (request.headers['content-type'] || '').toLowerCase();
    const isMultipart = contentType.includes('multipart/form-data');

    if (isMultipart) {
      const data = await request.file();
      if (data) {
        if (!isAllowedFile(data.mimetype, data.filename)) {
          return reply.status(400).send({
            error: 'Unsupported file type. Use PDF, DOC, DOCX, or TXT.',
          });
        }
        const buffer = await data.toBuffer();
        try {
          resumeText = await extractResumeText(
            buffer,
            data.mimetype,
            data.filename
          );
        } catch (err: any) {
          return reply.status(400).send({
            error: err?.message || 'Failed to extract text from file',
          });
        }
        if (!resumeText) {
          return reply.status(400).send({
            error: 'Could not extract text from the uploaded file.',
          });
        }
      }
    }
    if (!resumeText) {
      const body = request.body as any;
      resumeText = typeof body?.resumeText === 'string' ? body.resumeText : '';
      if (!resumeText) {
        return reply.status(400).send({
          error: 'Upload a resume file (PDF, DOC, DOCX, TXT) or send resumeText in the request body.',
        });
      }
    }

    user.resumeText = resumeText;
    await writeDb(db);
    return reply.send({ ok: true });
  });

  // Persist applications (so "My Tracker" survives refresh)
  fastify.get('/applications', { preHandler: (fastify as any).authenticate }, async (request, reply) => {
    const authUser = (request as any).user as { sub?: string };
    if (!authUser?.sub) return reply.status(401).send({ error: 'unauthorized' });
    const db = await readDb();
    const applications = db.applications.filter((a) => a.userId === authUser.sub);
    return reply.send({ applications });
  });

  fastify.post('/applications', { preHandler: (fastify as any).authenticate }, async (request, reply) => {
    const authUser = (request as any).user as { sub?: string };
    if (!authUser?.sub) return reply.status(401).send({ error: 'unauthorized' });

    const { jobId, jobTitle, company, status, timestamp, redirect_url } = request.body as any;
    if (typeof jobId !== 'string' || typeof jobTitle !== 'string' || typeof company !== 'string') {
      return reply.status(400).send({ error: 'jobId, jobTitle, company are required' });
    }
    if (typeof status !== 'string') {
      return reply.status(400).send({ error: 'status is required' });
    }

    const db = await readDb();
    const app: any = {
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