import axios from 'axios';
import { API_BASE_URL } from '../config/api.config';

let accessToken = '';
let onUnauthorized = () => {};

export const setAccessToken = (token) => {
  accessToken = token;
};

export const getAccessToken = () => {
  return accessToken;
};

export const setUnauthorizedCallback = (callback) => {
  onUnauthorized = callback;
};

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Send and receive HTTP-only cookies
});

// Request interceptor: Attach accessToken if present
api.interceptors.request.use(
  (config) => {
    if (accessToken) {
      config.headers['Authorization'] = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: Auto-refresh access token on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Skip retrying auth endpoints to avoid infinite loops
    const isAuthRequest = originalRequest.url.includes('/auth/refresh') || 
                          originalRequest.url.includes('/auth/login') ||
                          originalRequest.url.includes('/auth/signup');

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthRequest) {
      originalRequest._retry = true;
      try {
        const res = await axios.post(`${API_BASE_URL}/auth/refresh`, {}, { withCredentials: true });
        const newToken = res.data.accessToken;
        setAccessToken(newToken);
        originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        setAccessToken('');
        onUnauthorized(); // Reset React auth state on session expiration
        return Promise.reject(refreshError);
      }
    }
    
    // Trigger unauthorized callback on direct 401 failures
    if (error.response?.status === 401) {
      onUnauthorized();
    }

    return Promise.reject(error);
  }
);

export default api;
