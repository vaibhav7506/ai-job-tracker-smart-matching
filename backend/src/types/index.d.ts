export type ApplicationStatus = 'Applied' | 'No, just browsing' | 'Applied Earlier' | 'Interview' | 'Offer' | 'Rejected';
export interface Job {
    id: string;
    title: string;
    company: string;
    location: string;
    description: string;
    score: number;
    explanation: string;
    redirect_url: string;
    jobType: 'Full-time' | 'Part-time' | 'Contract' | 'Internship';
    workMode: 'Remote' | 'Hybrid' | 'On-site';
    posted: string;
}
export interface Application {
    id: string;
    jobTitle: string;
    company: string;
    status: ApplicationStatus;
    timestamp: string;
}
export interface JobFilters {
    role: string;
    skills: string[];
    location: string;
    workMode: string;
    jobType: string;
    minScore: number;
}
//# sourceMappingURL=index.d.ts.map