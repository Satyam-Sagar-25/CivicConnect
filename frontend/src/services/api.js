import axios from 'axios';
import { getAuth } from 'firebase/auth';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach Firebase token to requests
api.interceptors.request.use(
  async (config) => {
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      if (user) {
        const token = await user.getIdToken();
        config.headers.Authorization = `Bearer ${token}`;
      } else {
        // Fallback for development if not using Firebase or before it loads
        const devToken = localStorage.getItem('dev_token');
        if (devToken) {
          config.headers.Authorization = `Bearer ${devToken}`;
        }
      }
    } catch (error) {
      console.error('Error getting auth token:', error);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle token expiry / unauthenticated
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      console.warn('Unauthenticated access, redirecting to login...');
      // Optionally remove local storage variables or trigger a redirect
    }
    return Promise.reject(error);
  }
);

// Helper to extract response data
const handleResponse = (response) => response.data;

export const apiService = {
  // Auth API
  auth: {
    register: (userData) => api.post('/auth/register', userData).then(handleResponse),
    login: () => api.post('/auth/login').then(handleResponse),
    google: (userData) => api.post('/auth/google', userData).then(handleResponse),
  },

  // Users API
  users: {
    getMe: () => api.get('/users/me').then(handleResponse),
    updateMe: (updates) => api.put('/users/me', updates).then(handleResponse),
    getLeaderboard: (params = 10) => {
      const searchParams = new URLSearchParams();
      if (typeof params === 'number') {
        searchParams.append('limit', params);
      } else if (params && typeof params === 'object') {
        Object.keys(params).forEach((key) => {
          if (params[key] !== undefined && params[key] !== null) {
            searchParams.append(key, params[key]);
          }
        });
      }
      return api.get(`/users/leaderboard?${searchParams.toString()}`).then(handleResponse);
    },
    getUserById: (id) => api.get(`/users/${id}`).then(handleResponse),
  },

  // Issues API
  issues: {
    getIssues: (filters = {}) => {
      const params = new URLSearchParams();
      Object.keys(filters).forEach((key) => {
        if (filters[key] !== undefined && filters[key] !== null) {
          params.append(key, filters[key]);
        }
      });
      return api.get(`/issues?${params.toString()}`).then(handleResponse);
    },
    getNearby: (lat, lng, radius = 5000) => api.get(`/issues/nearby?lat=${lat}&lng=${lng}&radius=${radius}`).then(handleResponse),
    getById: (id) => api.get(`/issues/${id}`).then(handleResponse),
    create: (issueData) => {
      // If it's a FormData object (has file), let Axios set the boundary header
      const headers = issueData instanceof FormData 
        ? { 'Content-Type': 'multipart/form-data' } 
        : { 'Content-Type': 'application/json' };
      return api.post('/issues', issueData, { headers }).then(handleResponse);
    },
    update: (id, updates) => api.put(`/issues/${id}`, updates).then(handleResponse),
    delete: (id) => api.delete(`/issues/${id}`).then(handleResponse),
    verify: (id) => api.post(`/issues/${id}/verify`).then(handleResponse),
    toggleSupport: (id) => api.post(`/issues/${id}/support`).then(handleResponse),
    addComment: (id, content) => api.post(`/issues/${id}/comment`, { content }).then(handleResponse),
    addOfficialUpdate: (id, content) => api.post(`/issues/${id}/update`, { content }).then(handleResponse),
  },

  // Discussions API
  discussions: {
    getDiscussions: (filters = {}) => {
      const params = new URLSearchParams();
      Object.keys(filters).forEach((key) => {
        if (filters[key] !== undefined && filters[key] !== null) {
          params.append(key, filters[key]);
        }
      });
      return api.get(`/discussions?${params.toString()}`).then(handleResponse);
    },
    getById: (id) => api.get(`/discussions/${id}`).then(handleResponse),
    create: (discussionData) => {
      const headers = discussionData instanceof FormData
        ? { 'Content-Type': 'multipart/form-data' }
        : { 'Content-Type': 'application/json' };
      return api.post('/discussions', discussionData, { headers }).then(handleResponse);
    },
    toggleLike: (id) => api.post(`/discussions/${id}/like`).then(handleResponse),
    addComment: (id, content, parentId = null) => api.post(`/discussions/${id}/comment`, { content, parentId }).then(handleResponse),
    updateComment: (discussionId, commentId, content) => api.put(`/discussions/${discussionId}/comments/${commentId}`, { content }).then(handleResponse),
    delete: (id) => api.delete(`/discussions/${id}`).then(handleResponse),
    deleteComment: (id, commentId) => api.delete(`/discussions/${id}/comments/${commentId}`).then(handleResponse),
  },

  // Events API
  events: {
    getEvents: (filters = {}) => {
      const params = new URLSearchParams();
      Object.keys(filters).forEach((key) => {
        if (filters[key] !== undefined && filters[key] !== null) {
          params.append(key, filters[key]);
        }
      });
      return api.get(`/events?${params.toString()}`).then(handleResponse);
    },
    getById: (id) => api.get(`/events/${id}`).then(handleResponse),
    create: (eventData) => {
      const headers = eventData instanceof FormData
        ? { 'Content-Type': 'multipart/form-data' }
        : { 'Content-Type': 'application/json' };
      return api.post('/events', eventData, { headers }).then(handleResponse);
    },
    toggleJoin: (id) => api.post(`/events/${id}/join`).then(handleResponse),
    delete: (id) => api.delete(`/events/${id}`).then(handleResponse),
  },

  // Notifications API
  notifications: {
    getNotifications: (page = 1, limit = 20) => api.get(`/notifications?page=${page}&limit=${limit}`).then(handleResponse),
    getUnreadCount: () => api.get('/notifications/unread-count').then(handleResponse),
    markAsRead: (id) => api.put(`/notifications/${id}/read`).then(handleResponse),
    markAllAsRead: () => api.put('/notifications/read-all').then(handleResponse),
  },

  // AI API
  ai: {
    analyzeImage: (imageData) => {
      const headers = imageData instanceof FormData 
        ? { 'Content-Type': 'multipart/form-data' } 
        : { 'Content-Type': 'application/json' };
      return api.post('/ai/analyze-image', imageData, { headers }).then(handleResponse);
    },
    chat: (message, history = []) => api.post('/ai/chat', { message, history }).then(handleResponse),
    checkDuplicate: (issueData) => api.post('/ai/check-duplicate', issueData).then(handleResponse),
  },

  // Admin API
  admin: {
    getStats: () => api.get('/admin/stats').then(handleResponse),
    getUsers: (filters = {}) => {
      const params = new URLSearchParams();
      Object.keys(filters).forEach((key) => {
        if (filters[key] !== undefined && filters[key] !== null) {
          params.append(key, filters[key]);
        }
      });
      return api.get(`/admin/users?${params.toString()}`).then(handleResponse);
    },
    updateUserRole: (id, role, department = null) => api.put(`/admin/users/${id}/role`, { role, department }).then(handleResponse),
    exportData: (type = 'issues') => api.get(`/admin/export?type=${type}`, { responseType: 'blob' }),
    getAIStats: () => api.get('/admin/ai-stats').then(handleResponse),
    getDepartments: () => api.get('/admin/departments').then(handleResponse),
    createDepartment: (deptData) => api.post('/admin/departments', deptData).then(handleResponse),
    updateDepartment: (id, deptData) => api.put(`/admin/departments/${id}`, deptData).then(handleResponse),
    deleteDepartment: (id) => api.delete(`/admin/departments/${id}`).then(handleResponse),
  },

  // Official API
  official: {
    getAssignedIssues: () => api.get('/official/assigned').then(handleResponse),
    getStats: () => api.get('/official/stats').then(handleResponse),
  },
};

export default apiService;
