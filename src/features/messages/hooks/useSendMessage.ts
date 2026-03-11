import { useMutation, useQueryClient } from '@tanstack/react-query';
import { messagesService } from '../services/messagesService';
import type { CreateMessageRequest } from '../types';

export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateMessageRequest) =>
      messagesService.create(data).then((res) => res.data.data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['messages', variables.senderId, variables.receiverId, variables.carId],
      });
    },
  });
}
