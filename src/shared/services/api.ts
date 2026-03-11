import axios from 'axios';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

const isNgrok = BASE_URL.includes('ngrok');

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    ...(isNgrok && { 'ngrok-skip-browser-warning': '1' }),
  },
});

if (__DEV__) {
  console.log(`[API] Base URL: ${BASE_URL}`);

  api.interceptors.request.use((config) => {
    console.log(`[API] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    return config;
  });

  api.interceptors.response.use(
    (response) => {
      console.log(`[API] ✓ ${response.status} ${response.config.url}`);
      return response;
    },
    (error) => {
      const msg = error.response?.data?.message ?? error.message;
      const msgStr = Array.isArray(msg) ? msg.join('; ') : String(msg);
      console.log(`[API] ✗ ${error.response?.status ?? 'NETWORK'} ${error.config?.url} — ${msgStr}`);
      return Promise.reject(error);
    },
  );
}
