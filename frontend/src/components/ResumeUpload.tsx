import React, { useState } from 'react';
import { api } from '../lib/api';
import { FileText, Upload } from 'lucide-react';

const ACCEPT = '.pdf,.doc,.docx,.txt';
const MAX_SIZE_MB = 5;

export const ResumeUpload: React.FC<{ onUploadSuccess: () => void }> = ({ onUploadSuccess }) => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = e.target.files?.[0];
    setError(null);
    if (!chosen) {
      setFile(null);
      return;
    }
    if (chosen.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`File must be under ${MAX_SIZE_MB}MB`);
      setFile(null);
      return;
    }
    const ext = chosen.name.toLowerCase().split('.').pop();
    if (!['pdf', 'doc', 'docx', 'txt'].includes(ext || '')) {
      setError('Use PDF, DOC, DOCX, or TXT');
      setFile(null);
      return;
    }
    setFile(chosen);
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('resume', file);
      await api.post('/api/jobs/resume', formData);
      onUploadSuccess();
      setFile(null);
      alert('Resume updated!');
    } catch (err: any) {
      const msg = err?.response?.data?.error || 'Upload failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mb-8 p-6 border-2 border-dashed border-blue-200 rounded-xl bg-blue-50/30">
      <h2 className="text-lg font-bold text-blue-800 mb-2 flex items-center gap-2">
        <FileText className="w-5 h-5" /> Upload Resume
      </h2>
      <p className="text-sm text-gray-500 mb-4">
        Upload your resume (PDF, DOC, DOCX, or TXT) for AI match scoring.
      </p>
      <div className="flex flex-col sm:flex-row gap-4 items-start">
        <label className="flex-1 w-full cursor-pointer">
          <input
            type="file"
            accept={ACCEPT}
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 transition">
            <Upload className="w-5 h-5 text-blue-600 shrink-0" />
            <span className="text-sm text-gray-600 truncate">
              {file ? file.name : 'Choose a file...'}
            </span>
          </div>
        </label>
        <button
          onClick={handleUpload}
          disabled={!file || loading}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg font-bold transition shrink-0"
        >
          {loading ? 'Uploading...' : 'Update Profile'}
        </button>
      </div>
      {error && (
        <p className="mt-2 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
};
