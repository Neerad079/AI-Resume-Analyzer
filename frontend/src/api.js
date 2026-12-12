import axios from 'axios';

const rawApiBase = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
// Accepts the backend URL with or without the trailing /api
export const API_BASE = `${rawApiBase.trim().replace(/\/+$/, '').replace(/\/api$/, '')}/api`;

export const getBackendBaseUrl = () => {
  return API_BASE.replace(/\/api\/?$/, '');
};

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('hireiq_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally — but skip redirect for requests marked as optional
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config?._skipAuthRedirect) {
      localStorage.removeItem('hireiq_token');
      localStorage.removeItem('hireiq_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  googleLogin: (data) => api.post('/auth/google', data),
};

// Resumes (Multi-Resume Profile)
export const resumeAPI = {
  // list uses _skipAuthRedirect so a stale/missing token on optional pages
  // (BulletPolish, InterviewPrep) doesn't forcibly redirect to /login
  list: () => api.get('/resumes', { _skipAuthRedirect: true }),
  create: (data) => api.post('/resumes', data),
  update: (id, data) => api.put(`/resumes/${id}`, data),
  delete: (id) => api.delete(`/resumes/${id}`),
  parse: (formData) => api.post('/resumes/parse', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  upload: (formData) => api.post('/resumes/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};

// Analysis
export const analysisAPI = {
  match:          (data) => api.post('/analysis/match',            data),
  diagnose:       (data) => api.post('/analysis/diagnose',         data),
  rewriteBullets: (data) => api.post('/analysis/rewrite/bullets',  data),
  interviewPrep:  (data) => api.post('/analysis/interview-prep',   data),
};

// Outreach
export const outreachAPI = {
  generate: (data) => api.post('/outreach/generate', data),
};

// History (Consolidated Profile History & Legacy Fallback)
export const historyAPI = {
  // Profiles-based history
  getProfiles:   () => api.get('/history/profiles'),
  getProfile:    (resumeId) => api.get(`/history/profiles/${resumeId}`),
  saveResult:    (data) => api.post('/history/save', data),
  deleteResult:  (resultId) => api.delete(`/history/results/${resultId}`),
  deleteProfile: (resumeId) => api.delete(`/history/profiles/${resumeId}`),

  // Legacy analysis_history endpoints
  list:          (page = 0, size = 10) => api.get(`/history?page=${page}&size=${size}`),
  save:          (data) => api.post('/history', data),
  delete:        (id) => api.delete(`/history/${id}`),
};

export default api;
