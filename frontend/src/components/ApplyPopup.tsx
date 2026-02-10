import React, { useEffect, useState } from 'react';
import type { Job, ApplicationStatus } from '../types'; // Import your shared types

interface ApplyPopupProps {
  job: Job | null;
  onConfirm: (status: ApplicationStatus) => void; // Change from string to ApplicationStatus
}

export const ApplyPopup: React.FC<ApplyPopupProps> = ({ job, onConfirm }) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Smart Detection: Check for the application flag in storage
    const handleFocus = () => {
      const isApplying = localStorage.getItem('is_applying');
      if (isApplying === 'true' && job) {
        setShow(true);
        // Clear the flag so the popup doesn't loop
        localStorage.removeItem('is_applying'); 
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [job]);

  if (!show || !job) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
      <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl animate-in fade-in zoom-in duration-200">
        <h3 className="text-xl font-bold mb-2">Did you apply?</h3>
        <p className="text-gray-600 mb-6 text-sm">
          We noticed you opened the link for <strong>{job.title}</strong> at {job.company}.
        </p>
        
        <div className="flex flex-col gap-3">
          <button 
            onClick={() => { onConfirm('Applied'); setShow(false); }}
            className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-bold hover:bg-blue-700 transition"
          >
            Yes, Applied
          </button>
          <button 
            onClick={() => { onConfirm('Applied Earlier'); setShow(false); }}
            className="w-full bg-gray-100 text-gray-700 py-2.5 rounded-xl font-bold hover:bg-gray-200 transition"
          >
            I applied earlier
          </button>
          <button 
            onClick={() => { onConfirm('No, just browsing'); setShow(false); }}
            className="w-full text-gray-400 py-2 text-sm hover:text-gray-600 transition"
          >
            No, just browsing
          </button>
        </div>
      </div>
    </div>
  );
};