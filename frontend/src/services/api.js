import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('civicpulse_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      const requestUrl = error.config?.url || '';
      const isAuthCheck =
        requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

      if (!isAuthCheck) {
        localStorage.removeItem('civicpulse_token');
        localStorage.removeItem('civicpulse_user');
        window.dispatchEvent(new Event('civicpulse:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export default api;
