import axios from 'axios';
import { auth } from '../firebase/config.js';

const baseURL = import.meta.env.VITE_API_BASE_URL;

const api = axios.create({ baseURL });

api.interceptors.request.use(async (config) => {
  if (!baseURL) {
    return Promise.reject(new Error('Missing VITE_API_BASE_URL in client environment'));
  }

  const token = await auth?.currentUser?.getIdToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;

