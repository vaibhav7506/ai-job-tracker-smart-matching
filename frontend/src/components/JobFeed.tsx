import React from 'react';
import type { Job } from '../types';

interface JobFeedProps {
  jobs: Job[];
  onApplyClick: (job: Job) => void;
}

export const JobFeed: React.FC<JobFeedProps> = ({ jobs, onApplyClick }) => {
  return (
    <div className="space-y-4">
      {jobs.length === 0 ? (
        <div className="text-center p-10 border-2 border-dashed rounded-xl text-gray-400">
          No jobs found. Try adjusting your filters or uploading a resume.
        </div>
      ) : (
        jobs.map((job) => (
          <div key={job.id} className="flex justify-between items-center p-6 border rounded-xl bg-white shadow-sm hover:shadow-md transition">
            <div className="flex-1">
              <h3 className="text-lg font-bold">{job.title}</h3>
              <p className="text-gray-600 font-medium">{job.company} • {job.location}</p>
              <div className="mt-2 flex gap-2">
                <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded">
                  {job.score}% Match
                </span>
              </div>
            </div>
            
            {/* The Missing Apply Button */}
            <button 
              onClick={() => onApplyClick(job)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-bold transition"
            >
              Apply
            </button>
          </div>
        ))
      )}
    </div>
  );
};