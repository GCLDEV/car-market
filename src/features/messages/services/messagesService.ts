import { api } from '@/shared/services/api';
import type { ApiResponse } from '@/shared/types/api';
import type { Message, MessagesListResponse, CreateMessageRequest } from '../types';

export const messagesService = {
  getConversations: (userId: string) =>
    api.get<ApiResponse<Message[]>>(`/messages/conversations/${userId}`),

  getConversation: (
    userId: string,
    otherUserId: string,
    params?: { carId?: string; page?: number; limit?: number }
  ) => {
    const queryParams: Record<string, string | number> = {
      page: params?.page ?? 1,
      limit: params?.limit ?? 50,
    };
    if (params?.carId) queryParams.carId = params.carId;
    return api.get<ApiResponse<MessagesListResponse>>(
      `/messages/conversation/${userId}/${otherUserId}`,
      { params: queryParams }
    );
  },

  create: (data: CreateMessageRequest) =>
    api.post<ApiResponse<Message>>('/messages', data),
};
