// Get the base API URL from environment variable or use localhost as fallback
const getBaseUrl = () => {
  // For production, use the environment variable
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  
  // For development, use localhost
  return 'http://localhost:5001/api';
};

export const API_BASE_URL = getBaseUrl();

export const API_CONFIG = {
  BASE_URL: API_BASE_URL,
  ENDPOINTS: {
    AUTH: {
      LOGIN: '/auth/login',
      REGISTER: '/auth/register',
      LOGOUT: '/auth/logout',
      PROFILE: '/auth/profile',
      SIGNUP_REQUEST_OTP: '/auth/signup/request-otp',
      SIGNUP_VERIFY_OTP: '/auth/signup/verify-otp',
      LOGIN_REQUEST_OTP: '/auth/login/request-otp',
      VERIFY_OTP: '/auth/verify-otp',
      CHECK_AVAILABILITY: '/auth/check-availability'
    },
    COURSES: {
      LIST: '/courses',
      DETAIL: '/courses',
      STATUS: '/courses',
      COMPLETE: '/courses'
    },
    ASSESSMENTS: {
      PROGRESS: '/assessments/progress',
      RESULTS: '/assessments/results',
      RESULT: '/assessments/result'
    },
    REVIEWS: {
      BASE: '/reviews',
      COURSE: '/reviews/course',
      HELPFUL: '/reviews',
      REPORT: '/reviews'
    },
    CERTIFICATES: '/certificates',
    PAYMENTS: '/payments'
  }
};

export const getApiUrl = (endpoint: string): string => {
  // Remove leading slash if present to avoid double slashes
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${API_BASE_URL}${cleanEndpoint}`;
};

// Helper to get full API URL (without /api suffix for some endpoints)
export const getFullApiUrl = (path: string): string => {
  const baseUrl = API_BASE_URL.replace('/api', '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${baseUrl}${cleanPath}`;
};
