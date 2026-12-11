import { AxiosError, AxiosHeaders } from 'axios';
import { renderHook, waitFor } from '@testing-library/react-native';
import React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { createTestQueryClient } from '@test-utils/render';
import { resetAllStores } from '@test-utils/resetStores';
import { useAuthStore } from '../stores/authStore';
import { useLogin, parseApiError } from './useLogin';
import { useRegister } from './useRegister';

function wrapper({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={createTestQueryClient()}>
      {children}
    </QueryClientProvider>
  );
}

describe('useLogin', () => {
  beforeEach(async () => {
    await resetAllStores();
  });

  it('authenticates the user on success', async () => {
    const { result } = await renderHook(() => useLogin(), { wrapper });

    await result.current.mutateAsync({
      email: 'maria@example.com',
      password: 'Senha@123',
    });

    await waitFor(() => {
      expect(useAuthStore.getState().isAuthenticated).toBe(true);
      expect(useAuthStore.getState().token).toBe('test-access-token');
    });
  });

  it('exposes an error for invalid credentials', async () => {
    const { result } = await renderHook(() => useLogin(), { wrapper });

    await expect(
      result.current.mutateAsync({
        email: 'maria@example.com',
        password: 'wrong-password',
      }),
    ).rejects.toMatchObject({ response: { status: 401 } });
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });
});

describe('useRegister', () => {
  beforeEach(async () => {
    await resetAllStores();
  });

  it('authenticates the user after registration', async () => {
    const { result } = await renderHook(() => useRegister(), { wrapper });

    await result.current.mutateAsync({
      name: 'Maria Oliveira',
      email: 'maria@example.com',
      password: 'Senha@123',
    });

    await waitFor(() => {
      expect(useAuthStore.getState().user?.email).toBe('maria@example.com');
    });
  });
});

describe('parseApiError', () => {
  function axiosError(data?: unknown, withResponse = true) {
    const config = { headers: new AxiosHeaders() };
    return new AxiosError(
      'Request failed',
      'ERR_BAD_REQUEST',
      config,
      {},
      withResponse
        ? { data, status: 400, statusText: 'Bad Request', headers: {}, config }
        : undefined,
    );
  }

  it('returns the first message when the API sends an array', () => {
    expect(
      parseApiError(axiosError({ message: ['E-mail inválido', 'Senha inválida'] })),
    ).toBe('E-mail inválido');
  });

  it('returns a string message from the API', () => {
    expect(parseApiError(axiosError({ message: 'Credenciais inválidas' }))).toBe(
      'Credenciais inválidas',
    );
  });

  it('returns a connection message for network failures', () => {
    expect(parseApiError(axiosError(undefined, false))).toBe(
      'Sem conexão com o servidor',
    );
  });

  it('returns a generic message for unknown errors', () => {
    expect(parseApiError(new Error('boom'))).toBe('Ocorreu um erro inesperado');
  });
});
