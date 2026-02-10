import React from 'react';
import { useJobStore } from '../store/useJobStore';
import { Calendar, Briefcase, ChevronRight } from 'lucide-react';
import type { Application } from '../types';

export const Dashboard: React.FC = () => {
  const { applications } = useJobStore();

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-8 flex items-center gap-2">
        <Briefcase className="text-blue-600" /> Application History
      </h2>

      {applications.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-dashed text-gray-400">
          No applications tracked yet. Start applying to see your progress!
        </div>
      ) : (
        <div className="space-y-6">
          {applications.map((app: Application) => (
            <div key={app.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-5 flex justify-between items-center bg-gray-50/50">
                <div>
                  <h3 className="font-bold text-lg">{app.jobTitle}</h3>
                  <p className="text-gray-600 text-sm">{app.company}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                  app.status === 'Offer' ? 'bg-green-100 text-green-700' : 
                  app.status === 'Rejected' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                }`}>
                  {app.status}
                </span>
              </div>
              
              {/* Mandatory Timeline per Application [cite: 91] */}
              <div className="p-5 border-t border-gray-100">
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <div className="flex items-center gap-1">
                    <Calendar size={14} />
                    {new Date(app.timestamp).toLocaleDateString()}
                  </div>
                  <ChevronRight size={14} />
                  <span className="font-medium text-gray-700">Initial Application</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};