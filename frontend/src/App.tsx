import { useState, useEffect } from 'react';
import { useJobStore } from './store/useJobStore';
import { Sidebar } from './components/Sidebar';
import { JobFeed } from './components/JobFeed';
import { AIChat } from './components/AIChat';
import { ApplyPopup } from './components/ApplyPopup';
import { Dashboard } from './components/Dashboard';
import { ResumeUpload } from './components/ResumeUpload';
import { AuthPage } from './components/AuthPage';
import type { Job, ApplicationStatus } from './types'; // Added ApplicationStatus type
import { api } from './lib/api';

function App() {
  const { filters, setFilters, addApplication, setApplications } = useJobStore();
  const [activeJob, setActiveJob] = useState<Job | null>(null);
  const [view, setView] = useState<'feed' | 'tracker'>('feed');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);

  // Bootstrap auth from localStorage token
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      setAuthLoading(false);
      return;
    }
    api.get('/api/auth/me')
      .then((res) => setUser(res.data.user))
      .catch(() => localStorage.removeItem('auth_token'))
      .finally(() => setAuthLoading(false));
  }, []);

  // Load persisted applications for the signed-in user
  useEffect(() => {
    if (!user) return;
    api.get('/api/jobs/applications')
      .then((res) => setApplications(res.data.applications || []))
      .catch(() => setApplications([]));
  }, [user, setApplications]);

  // Requirement: Fetch jobs from external sources and score them with AI
  const fetchJobs = async () => {
    setLoading(true);
    try {
      // Points to your Fastify + Node.js backend
      const response = await api.get('/api/jobs/feed', {
        params: { 
          role: filters.role,
          location: filters.location,
          // Mandatory filters: Work mode, job type, and min score
          workMode: filters.workMode,
          jobType: filters.jobType,
          minScore: filters.minScore
        }
      });
      
      // Update the state with jobs that include match scores
      setJobs(response.data.jobs);
    } catch (error) {
      console.error("Failed to fetch jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch whenever filters change (manual or AI-controlled)
  useEffect(() => {
    fetchJobs();
  }, [filters]);

  const handleApplyClick = (job: Job) => {
    setActiveJob(job);
    localStorage.setItem('is_applying', 'true'); // Flag for the Smart Popup
    window.open(job.redirect_url, '_blank'); // Open job link in new tab
  };

  // Fixed: Replaced 'any' with ApplicationStatus for strict type compliance
  const handleConfirmApplication = (status: ApplicationStatus) => {
    // Logic: Do not track if user was "just browsing"
    if (activeJob && status !== 'No, just browsing') {
      const localApp = {
        id: Math.random().toString(36).substr(2, 9),
        jobId: activeJob.id,
        jobTitle: activeJob.title,
        company: activeJob.company,
        status: status, // Options: Applied or Applied Earlier
        timestamp: new Date().toISOString(), // Mandatory timeline tracking
        redirect_url: activeJob.redirect_url
      };
      addApplication(localApp);
      // Persist to backend so the tracker survives refresh
      api.post('/api/jobs/applications', {
        jobId: activeJob.id,
        jobTitle: activeJob.title,
        company: activeJob.company,
        status,
        timestamp: localApp.timestamp,
        redirect_url: activeJob.redirect_url
      }).catch(() => {
        // Non-blocking: keep local tracking even if backend persistence fails
      });
    }
    // Cleanup active job to close popup
    setActiveJob(null);
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    setUser(null);
    setApplications([]);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Loading...
      </div>
    );
  }

  if (!user) {
    return (
      <AuthPage
        onAuthed={(token, u) => {
          localStorage.setItem('auth_token', token);
          setUser(u);
        }}
      />
    );
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar handles manual filter updates */}
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-y-auto">
        <header className="bg-white border-b p-4 flex justify-between items-center sticky top-0 z-10 shadow-sm">
          <h1 className="text-xl font-bold text-blue-700">AI Job Matcher</h1>
          <div className="flex gap-4">
            <div className="hidden md:flex items-center text-sm text-gray-500">
              {user.email}
            </div>
            <button 
              onClick={() => setView('feed')} 
              className={`px-4 py-2 rounded-lg transition ${view === 'feed' ? 'bg-blue-600 text-white font-bold' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              Job Feed
            </button>
            <button 
              onClick={() => setView('tracker')} 
              className={`px-4 py-2 rounded-lg transition ${view === 'tracker' ? 'bg-blue-600 text-white font-bold' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              My Tracker
            </button>
            <button
              onClick={logout}
              className="px-4 py-2 rounded-lg transition text-gray-600 hover:bg-gray-100"
            >
              Logout
            </button>
          </div>
        </header>

        <div className="p-6 max-w-7xl mx-auto w-full">
          {/* Resume upload triggers AI scoring */}
          <ResumeUpload onUploadSuccess={fetchJobs} />

          {loading ? (
            <div className="text-center py-20 font-medium text-gray-500">Intelligently matching jobs with your resume...</div>
          ) : view === 'feed' ? (
            /* Pass the apply click handler to show the buttons */
            <JobFeed jobs={jobs} onApplyClick={handleApplyClick} />
          ) : (
            /* Dashboard displays the application timeline */
            <Dashboard />
          )}
        </div>
      </div>

      {/* AI Assistant for natural language filter control */}
      <AIChat 
        currentFilters={filters} 
        onFilterUpdate={(updated) => setFilters(updated)} 
      />

      {/* Smart Popup for tracking applications */}
      <ApplyPopup job={activeJob} onConfirm={handleConfirmApplication} />
    </div>
  );
}

export default App;