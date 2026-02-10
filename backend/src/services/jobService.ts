import axios from 'axios';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

// Load .env from project root and backend/ (works when running from root or backend/)
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

const ADZUNA_APP_ID = process.env.ADZUNA_APP_ID;
const ADZUNA_APP_KEY = process.env.ADZUNA_APP_KEY;

const cleanHtml = (str: string) => (str || '').replace(/<\/?[^>]+(>|$)/g, '').trim();

export const fetchAdzunaJobs = async (query: string = 'Developer', location: string = 'India') => {
  if (!ADZUNA_APP_ID || !ADZUNA_APP_KEY) {
    console.error("Adzuna API: ADZUNA_APP_ID and ADZUNA_APP_KEY must be set in .env");
    return [];
  }

  try {
    const response = await axios.get(
      `https://api.adzuna.com/v1/api/jobs/in/search/1`,
      {
        params: {
          app_id: ADZUNA_APP_ID,
          app_key: ADZUNA_APP_KEY,
          results_per_page: 20,
          what: query,
          where: location,
        },
        headers: { Accept: 'application/json' },
        timeout: 10000,
      }
    );

    const data = response.data;
    const results = Array.isArray(data?.results) ? data.results : [];

    return results.map((job: any) => ({
      id: String(job.id || job.objectID || Math.random().toString(36).slice(2)),
      title: cleanHtml(job.title || 'Untitled'),
      company: job.company?.display_name || job.company?.name || 'Company',
      location: job.location?.display_name || job.location?.area?.[0] || location || 'Remote',
      description: cleanHtml(job.description || ''),
      redirect_url: job.redirect_url || job.url || '#',
      posted: job.created || new Date().toISOString(),
    }));
  } catch (error: any) {
    console.error("Adzuna Fetch Error:", error?.response?.data || error?.message || error);
    return [];
  }
};