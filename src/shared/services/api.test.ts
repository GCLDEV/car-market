import { http, HttpResponse } from 'msw';
import { waitFor } from '@testing-library/react-native';
import { server } from '@test-utils/server';
import { API_URL } from '@test-utils/apiUrl';
import { buildCar } from '@test-utils/factories';
import { resetAllStores } from '@test-utils/resetStores';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { api } from './api';

describe('api client', () => {
  beforeEach(async () => {
    await resetAllStores();
  });

  it('uses the configured base URL and JSON headers', () => {
    expect(api.defaults.baseURL).toBe(API_URL);
    expect(api.defaults.headers['Content-Type']).toBe('application/json');
  });

  it('returns the parsed response for successful requests', async () => {
    const car = buildCar({ id: 'car-1' });
    server.use(
      http.get(`${API_URL}/cars/car-1`, () => HttpResponse.json({ data: car })),
    );

    const response = await api.get('/cars/car-1');

    expect(response.status).toBe(200);
    expect(response.data.data).toEqual(car);
  });

  it('rejects with an Axios error and keeps the session on server errors', async () => {
    useAuthStore.getState().setAuth('token-123', {
      id: 'user-1',
      name: 'Maria',
      email: 'maria@example.com',
      phone: null,
      role: 'BUYER',
    });
    server.use(
      http.get(`${API_URL}/cars`, () =>
        HttpResponse.json({ message: 'Erro interno' }, { status: 500 }),
      ),
    );

    await expect(api.get('/cars')).rejects.toMatchObject({
      response: { status: 500, data: { message: 'Erro interno' } },
    });
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
  });

  it('logs out and redirects to login on 401', async () => {
    useAuthStore.getState().setAuth('expired-token', {
      id: 'user-1',
      name: 'Maria',
      email: 'maria@example.com',
      phone: null,
      role: 'BUYER',
    });
    server.use(
      http.get(`${API_URL}/cars`, () =>
        HttpResponse.json({ message: 'Não autorizado' }, { status: 401 }),
      ),
    );

    await expect(api.get('/cars')).rejects.toMatchObject({
      response: { status: 401 },
    });

    await waitFor(() => {
      expect(useAuthStore.getState().isAuthenticated).toBe(false);
      expect(useAuthStore.getState().token).toBeNull();
    });
    expect(api.defaults.headers.common.Authorization).toBeUndefined();
  });

  it('rejects on network failure without logging out', async () => {
    useAuthStore.getState().setAuth('token-123', {
      id: 'user-1',
      name: 'Maria',
      email: 'maria@example.com',
      phone: null,
      role: 'BUYER',
    });
    server.use(http.get(`${API_URL}/cars`, () => HttpResponse.error()));

    await expect(api.get('/cars')).rejects.toThrow('Network error');
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
  });
});
