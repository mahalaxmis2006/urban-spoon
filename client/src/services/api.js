import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const SERVER_ROOT_URL = API_BASE_URL.replace(/\/api\/?$/, '');

export const resolveAssetUrl = (pathOrUrl) => {
  if (!pathOrUrl) return '/images/hero-dining.jpg';
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) return pathOrUrl;
  if (pathOrUrl.startsWith('/uploads/')) return `${SERVER_ROOT_URL}${pathOrUrl}`;
  return pathOrUrl;
};

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('us_admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getApiErrorMessage = (err, fallback = 'Something went wrong. Please try again.') =>
  err?.response?.data?.message || err?.message || fallback;

export const menuApi = {
  list: (params) => api.get('/menu', { params }).then((r) => r.data),
  getById: (id) => api.get(`/menu/${id}`).then((r) => r.data),
};

export const reservationApi = {
  checkAvailability: (params) => api.get('/reservations/availability', { params }).then((r) => r.data),
  create: (payload) => api.post('/reservations', payload).then((r) => r.data),
  track: (referenceId, verification) =>
    api.get('/reservations/track', { params: { referenceId, verification } }).then((r) => r.data),
  requestModification: (payload) => api.post('/reservations/modify', payload).then((r) => r.data),
  requestCancellation: (payload) => api.post('/reservations/cancel', payload).then((r) => r.data),
  history: (verification) =>
    api.get('/reservations/history', { params: { verification } }).then((r) => r.data),
};

export const reviewApi = {
  listApproved: () => api.get('/reviews').then((r) => r.data),
  submit: (payload) => api.post('/reviews', payload).then((r) => r.data),
};

export const newsletterApi = {
  subscribe: (email) => api.post('/newsletter/subscribe', { email }).then((r) => r.data),
};

export const authApi = {
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};

export const adminApi = {
  overview: () => api.get('/admin/reservations/overview').then((r) => r.data),
  reservations: (params) => api.get('/admin/reservations', { params }).then((r) => r.data),
  calendar: (params) => api.get('/admin/reservations/calendar', { params }).then((r) => r.data),
  analytics: () => api.get('/admin/reservations/analytics').then((r) => r.data),
  reservationById: (id) => api.get(`/admin/reservations/${id}`).then((r) => r.data),
  updateStatus: (id, payload) =>
    api.patch(`/admin/reservations/${id}/status`, payload).then((r) => r.data),
  resolveModification: (id, payload) =>
    api.patch(`/admin/reservations/${id}/modification`, payload).then((r) => r.data),
  updateReservation: (id, payload) =>
    api.patch(`/admin/reservations/${id}`, payload).then((r) => r.data),
  deleteReservation: (id) => api.delete(`/admin/reservations/${id}`).then((r) => r.data),
  exportReservationsUrl: () => `${API_BASE_URL}/admin/reservations/export`,
  createMenuItem: (payload) => api.post('/admin/menu', payload).then((r) => r.data),
  updateMenuItem: (id, payload) => api.put(`/admin/menu/${id}`, payload).then((r) => r.data),
  deleteMenuItem: (id) => api.delete(`/admin/menu/${id}`).then((r) => r.data),
  uploadMenuImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return api
      .post('/admin/menu/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },
  reviews: () => api.get('/admin/reviews').then((r) => r.data),
  updateReviewApproval: (id, approved) =>
    api.patch(`/admin/reviews/${id}`, { approved }).then((r) => r.data),
  deleteReview: (id) => api.delete(`/admin/reviews/${id}`).then((r) => r.data),
  subscribers: () => api.get('/admin/newsletter').then((r) => r.data),
  exportSubscribersCsv: () =>
    api.get('/admin/newsletter/export', { responseType: 'blob' }).then((r) => r.data),
  exportReservationsCsv: () =>
    api.get('/admin/reservations/export', { responseType: 'blob' }).then((r) => r.data),
  settings: () => api.get('/admin/settings').then((r) => r.data),
  updateSettings: (payload) => api.put('/admin/settings', payload).then((r) => r.data),
  logs: () => api.get('/admin/logs').then((r) => r.data),
  customers: () => api.get('/admin/customers').then((r) => r.data),
};

export default api;
