import { create } from 'zustand';

interface JobState {
  filters: {
    role: string;
    skills: string[];
    location: string;
    workMode: string;
    jobType: string;
    minScore: number;
  };
  applications: any[];
  setFilters: (newFilters: any) => void;
  addApplication: (app: any) => void;
  setApplications: (apps: any[]) => void;
  resetFilters: () => void;
}

export const useJobStore = create<JobState>((set) => ({
  filters: {
    role: '',
    skills: [],
    location: '',
    workMode: 'All',
    jobType: 'All',
    minScore: 0,
  },
  applications: [],
  setFilters: (newFilters) => 
    set((state) => ({ filters: { ...state.filters, ...newFilters } })),
  addApplication: (app) => 
    set((state) => ({ applications: [...state.applications, app] })),
  setApplications: (apps) => set({ applications: apps }),
  resetFilters: () => 
    set({ filters: { role: '', skills: [], location: '', workMode: 'All', jobType: 'All', minScore: 0 } }),
}));