import axios from 'axios';

const api = axios.create({ baseURL: '/api/terrain' });

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('terrain_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('terrain_token');
      localStorage.removeItem('terrain_user');
      if (!window.location.pathname.endsWith('/login')) window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
