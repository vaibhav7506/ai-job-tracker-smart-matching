import axios from "axios";

// VITE_API_URL: set in .env. Empty = same origin (for Vercel). Omit = localhost:3001 for dev
const envUrl = (import.meta as any).env?.VITE_API_URL;
const baseURL =
  envUrl !== undefined && envUrl !== ""
    ? String(envUrl)
    : (import.meta as any).env?.DEV
      ? "http://localhost:3001"
      : "";

export const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");
  if (token) {
    config.headers = config.headers || {};
    (config.headers as any).Authorization = `Bearer ${token}`;
  }
  return config;
});

