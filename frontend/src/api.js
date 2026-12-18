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

const bearer = () => {
  const token = localStorage.getItem('hireiq_token');
  return token ? `Bearer ${token}` : null;
};

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = bearer();
  if (token) config.headers.Authorization = token;
  return config;
});

// A login lasts a day. When the server stops accepting yours, AuthContext signs you out.
let ranOut = () => {};
export const onLoginRanOut = (run) => { ranOut = run; };

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const { response, config } = error;
    // A late answer to a request from an older login doesn't count against the one you have now
    if (response?.status === 401 && !config?._skipSignOut && (config.headers.Authorization ?? null) === bearer()) ranOut();
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  // A wrong password answers 401, which the sign-in page explains itself
  login: (data) => api.post('/auth/login', data, { _skipSignOut: true }),
  googleLogin: (data) => api.post('/auth/google', data),
  // Trades the one-time code the Google sign-in sends back for a login
  exchange: (code) => api.post('/auth/exchange', { code }, { _skipSignOut: true }),
};

// Your account, with everything saved under it
export const accountAPI = {
  delete: () => api.delete('/account'),
};

// The server answers with `isDefault`, but when saving it only reads `default`, so send both.
const withDefault = (data) => ({ ...data, default: data.isDefault });

// Resumes (Multi-Resume Profile)
export const resumeAPI = {
  list: () => api.get('/resumes'),
  create: (data) => api.post('/resumes', withDefault(data)),
  update: (id, data) => api.put(`/resumes/${id}`, withDefault(data)),
  delete: (id) => api.delete(`/resumes/${id}`),
  parse: (formData) => api.post('/resumes/parse', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  upload: (formData) => api.post('/resumes/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};

// Analysis. `config` can carry an AbortSignal, so a run can be cancelled.
export const analysisAPI = {
  match:          (data, config) => api.post('/analysis/match',            data, config),
  diagnose:       (data, config) => api.post('/analysis/diagnose',         data, config),
  rewriteBullets: (data, config) => api.post('/analysis/rewrite/bullets',  data, config),
  interviewPrep:  (data, config) => api.post('/analysis/interview-prep',   data, config),
};

// Outreach
export const outreachAPI = {
  generate: (data, config) => api.post('/outreach/generate', data, config),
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
