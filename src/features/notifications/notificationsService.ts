import { api } from '@/shared/services/api';
import type { ApiResponse } from '@/shared/types/api';
import type { Notification } from './types';

export interface NotificationsListResponse {
  data: Notification[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const notificationsService = {
  list: (params?: { page?: number; limit?: number }) =>
    api.get<ApiResponse<NotificationsListResponse>>('/notifications', {
      params: { page: params?.page ?? 1, limit: params?.limit ?? 20 },
    }),

  markAsRead: (id: string) =>
    api.patch<ApiResponse<Notification>>(`/notifications/${id}/read`),

  markAllAsRead: () =>
    api.patch<ApiResponse<{ success: boolean }>>('/notifications/read-all'),
};
