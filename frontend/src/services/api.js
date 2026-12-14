import axios from 'axios';

import { getToken, removeToken } from '@/utils/auth.storage';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  timeout: 15000,

  headers: {
    Accept: 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (
      error.response?.status === 401 &&
      error.config?.headers?.Authorization &&
      !error.config?.url?.startsWith('/auth/')
    ) {
      removeToken();

      window.dispatchEvent(
        new Event('acadevent:unauthorized'),
      );
    }

    return Promise.reject(error);
  },
);

export default api;