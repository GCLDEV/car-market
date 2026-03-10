import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { authService } from '../services/authService';
import { useAuthStore } from '../stores/authStore';
import type { ApiError } from '@/shared/types/api';
import type { LoginRequest } from '../types';

export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth);

  return useMutation({
    mutationFn: (data: LoginRequest) => authService.login(data),
    onSuccess: ({ data: response }) => {
      setAuth(response.data.accessToken, response.data.user);
    },
  });
}

export function parseApiError(error: unknown): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data as ApiError | undefined;
    if (data?.message) {
      return Array.isArray(data.message) ? data.message[0] : data.message;
    }
    if (!error.response) return 'Sem conexão com o servidor';
  }
  return 'Ocorreu um erro inesperado';
}
