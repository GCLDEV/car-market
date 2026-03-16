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

const logPayload = (data: unknown) => {
  if (data === undefined || data === null) return;
  if (data instanceof FormData) {
    console.log(`[API] Payload: [FormData]`);
    return;
  }
  try {
    const str = typeof data === 'string' ? data : JSON.stringify(data);
    const preview = str.length > 500 ? str.slice(0, 500) + '...' : str;
    console.log(`[API] Payload: ${preview}`);
  } catch {
    console.log('[API] Payload: [non-serializable]');
  }
};

const logResponse = (data: unknown) => {
  if (data === undefined || data === null) return;
  try {
    const str = typeof data === 'string' ? data : JSON.stringify(data);
    const preview = str.length > 500 ? str.slice(0, 500) + '...' : str;
    console.log(`[API] Response: ${preview}`);
  } catch {
    console.log('[API] Response: [non-serializable]');
  }
};

api.interceptors.request.use((config) => {
  const method = config.method?.toUpperCase() ?? 'GET';
  const url = `${config.baseURL}${config.url}`;
  console.log(`[API] → ${method} ${url}`);
  if (config.data !== undefined) {
    logPayload(config.data);
    // FormData: remove Content-Type para o RN definir multipart com boundary
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
  } else if (config.params && Object.keys(config.params).length > 0) {
    console.log(`[API] Params:`, config.params);
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    const url = response.config.url ?? '';
    console.log(`[API] ✓ ${response.status} ${url}`);
    if (response.data !== undefined) {
      logResponse(response.data);
    }
    return response;
  },
  async (error) => {
    const status = error.response?.status;
    const url = error.config?.url ?? '';
    const msg = error.response?.data?.message ?? error.message;
    const msgStr = Array.isArray(msg) ? msg.join('; ') : String(msg);
    const code = error.code ?? '';
    console.log(`[API] ✗ ${status ?? 'NETWORK'} ${url} — ${msgStr}`);
    if (code) console.log(`[API] Error code: ${code}`);
    if (error.message) console.log(`[API] Error message: ${error.message}`);
    if (error.response?.data) {
      logResponse(error.response.data);
    }

    if (status === 401) {
      try {
        const { useAuthStore } = await import('@/features/auth/stores/authStore');
        const { router } = await import('expo-router');
        useAuthStore.getState().logout();
        router.replace('/(auth)/login');
      } catch (e) {
        console.warn('[API] Erro ao fazer logout em 401:', e);
      }
    }

    return Promise.reject(error);
  },
);
