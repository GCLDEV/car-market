import axios from 'axios';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://828a-186-201-166-202.ngrok-free.app/api';

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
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
      console.log(`[API] ✗ ${error.response?.status ?? 'NETWORK'} ${error.config?.url} — ${error.message}`);
      return Promise.reject(error);
    },
  );
}
