import React from 'react';
import { useJobStore } from '../store/useJobStore';

export const Sidebar: React.FC = () => {
  const { filters, setFilters } = useJobStore();

  return (
    <aside className="w-64 p-4 border-r h-screen bg-white">
      <h2 className="font-bold text-lg mb-4">Job Filters</h2>
      
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700">Match Score</label>
        <select 
          className="mt-1 block w-full border rounded-md p-2"
          value={filters.minScore}
          onChange={(e) => setFilters({ minScore: Number(e.target.value) })}
        >
          <option value={0}>All</option>
          {/* Use {'>'} to avoid the parsing error */}
          <option value={70}>High ({'>'}70%)</option>
          <option value={40}>Medium (40-70%)</option>
        </select>
      </div>
      
      {/* Role / Title - text search [cite: 26] */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700">Role / Title</label>
        <input 
          type="text"
          className="mt-1 block w-full border rounded-md p-2"
          value={filters.role}
          onChange={(e) => setFilters({ role: e.target.value })}
          placeholder="Search roles..."
        />
      </div>
    </aside>
  );
};