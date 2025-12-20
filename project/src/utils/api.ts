// Utility to get the API base URL from environment variables
export const getApiBaseUrl = (): string => {
  return import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api';
};

export const getBackendUrl = (): string => {
  return import.meta.env.VITE_BACKEND_URL || 'http://localhost:5001';
};

export const API_BASE_URL = getApiBaseUrl();
export const BACKEND_URL = getBackendUrl();
