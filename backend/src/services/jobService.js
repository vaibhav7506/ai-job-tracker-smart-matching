import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config(); // Ensure .env variables are loaded
const ADZUNA_APP_ID = process.env.ADZUNA_APP_ID;
const ADZUNA_APP_KEY = process.env.ADZUNA_APP_KEY;
// FIX: Rename to fetchAdzunaJobs to match your route import
export const fetchAdzunaJobs = async (query = 'Developer', location = 'India') => {
    try {
        const response = await axios.get(`https://api.adzuna.com/v1/api/jobs/in/search/1`, {
            params: {
                app_id: ADZUNA_APP_ID,
                app_key: ADZUNA_APP_KEY,
                results_per_page: 10,
                what: query,
                where: location,
                content_type: 'application/json'
            }
        });
        // Map to the structure your JobFeed.tsx expects
        return response.data.results.map((job) => ({
            id: job.id,
            title: job.title.replace(/<\/?[^>]+(>|$)/g, ""), // Clean HTML tags from Adzuna
            company: job.company.display_name,
            location: job.location.display_name,
            description: job.description.replace(/<\/?[^>]+(>|$)/g, ""),
            redirect_url: job.redirect_url,
            posted: job.created
        }));
    }
    catch (error) {
        console.error("Adzuna Fetch Error:", error);
        return [];
    }
};
//# sourceMappingURL=jobService.js.map