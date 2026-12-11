import { waitFor } from '@testing-library/react-native';
import * as SecureStore from 'expo-secure-store';
import { api } from '@/shared/services/api';
import { useAuthStore } from './authStore';
import { buildUser } from '@test-utils/factories';
import { resetAllStores } from '@test-utils/resetStores';

describe('authStore', () => {
  beforeEach(async () => {
    await resetAllStores();
  });

  it('starts unauthenticated', () => {
    const state = useAuthStore.getState();

    expect(state.token).toBeNull();
    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });

  it('stores the session and sets the API authorization header', () => {
    const user = buildUser();

    useAuthStore.getState().setAuth('token-123', user);

    expect(useAuthStore.getState()).toMatchObject({
      token: 'token-123',
      user,
      isAuthenticated: true,
    });
    expect(api.defaults.headers.common.Authorization).toBe('Bearer token-123');
  });

  it('updates only the user', () => {
    const user = buildUser();
    useAuthStore.getState().setAuth('token-123', user);
    const updated = { ...user, name: 'Novo Nome' };

    useAuthStore.getState().setUser(updated);

    expect(useAuthStore.getState().user).toEqual(updated);
    expect(useAuthStore.getState().token).toBe('token-123');
  });

  it('logs out and removes the API authorization header', () => {
    useAuthStore.getState().setAuth('token-123', buildUser());

    useAuthStore.getState().logout();

    expect(useAuthStore.getState()).toMatchObject({
      token: null,
      user: null,
      isAuthenticated: false,
    });
    expect(api.defaults.headers.common.Authorization).toBeUndefined();
  });

  it('persists the token and user in secure storage', async () => {
    useAuthStore.getState().setAuth('token-123', buildUser({ id: 'user-1' }));

    await waitFor(() => {
      expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
        'car-market-auth',
        expect.stringContaining('token-123'),
      );
    });
  });
});
