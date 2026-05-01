import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('taxes_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('taxes_token');
      localStorage.removeItem('taxes_user');
      if (!window.location.pathname.endsWith('/login')) window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
