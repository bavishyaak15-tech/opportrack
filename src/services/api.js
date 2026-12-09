import axios from 'axios';

const TOKEN_KEY = 'oppotrack_token';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL.replace(/\/$/, ''),
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use((response) => {
  const payload = response.data;
  if (payload?.success === true && Object.prototype.hasOwnProperty.call(payload, 'data')) {
    response.data = payload.data;
  }
  return response;
});

export function getApiError(error) {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.response?.data?.error) return error.response.data.error;
  if (error.code === 'ECONNABORTED') return 'The server took too long to respond. Please try again.';
  if (!error.response && !error.request && error.message) return error.message;
  if (!error.response) return `Could not connect to the server at ${API_URL}. Check that the backend is running.`;
  return `Request failed (${error.response.status}). Please try again.`;
}

export { API_URL, TOKEN_KEY };
export default api;
