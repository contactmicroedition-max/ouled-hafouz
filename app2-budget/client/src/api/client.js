import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('budget_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('budget_token');
      localStorage.removeItem('budget_user');
      if (!window.location.pathname.includes('/admin/login')) window.location.href = '/admin/login';
    }
    return Promise.reject(err);
  }
);

export default api;
