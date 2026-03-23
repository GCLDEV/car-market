import { api } from './api';
import type { ApiResponse } from '@/shared/types/api';

export const pushService = {
  registerToken: (token: string, platform = 'expo') =>
    api.post<ApiResponse<unknown>>('/push/register', { token, platform }),
};
