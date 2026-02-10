# Deploy to Vercel

## Prerequisites

1. **Environment variables** – In your Vercel project settings, add:

   - `OPENAI_API_KEY` – Your OpenAI API key (required for AI match scoring)
   - `ADZUNA_APP_ID` – Adzuna API App ID (required for jobs)
   - `ADZUNA_APP_KEY` – Adzuna API App Key
   - `JWT_SECRET` – A random secret for auth tokens (e.g. `openssl rand -hex 32`)

2. **Optional** – `VITE_API_URL` – Leave empty when frontend and backend share the same domain on Vercel.

## Deploy

1. Install Vercel CLI: `npm i -g vercel`
2. From the project root, run: `vercel`
3. Follow the prompts. Vercel will auto-detect the Fastify server and build the frontend.

## Local development

- **Backend**: `cd backend && npm run dev` (runs on port 3001)
- **Frontend**: `cd frontend && npm run dev` (uses `VITE_API_URL=http://localhost:3001` in `.env`)
- Or use `vercel dev` from the project root to run the full app locally.

## Notes

- **Database**: On Vercel, the app uses `/tmp/db.json` (ephemeral). Data does not persist across cold starts. For production, consider Vercel KV or Postgres.
- **Resume upload**: Supports PDF, DOC, DOCX, and TXT files.
- **Adzuna**: Ensure your Adzuna app ID and key are valid for the India (`in`) job market.
