import { api } from '@/shared/services/api';
import type { ApiResponse } from '@/shared/types/api';
import type { AuthResponse, LoginRequest, RegisterRequest, User } from '../types';

export const authService = {
  login: (data: LoginRequest) =>
    api.post<ApiResponse<AuthResponse>>('/auth/login', data),

  register: (data: RegisterRequest) =>
    api.post<ApiResponse<AuthResponse>>('/auth/register', data),

  me: () => api.get<ApiResponse<User>>('/auth/me'),
};
