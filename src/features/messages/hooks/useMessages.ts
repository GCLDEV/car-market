import { useQuery } from '@tanstack/react-query';
import { messagesService } from '../services/messagesService';

export function useMessages(
  userId: string | undefined,
  otherUserId: string | undefined,
  carId: string | undefined
) {
  return useQuery({
    queryKey: ['messages', userId, otherUserId, carId],
    queryFn: async () => {
      if (!userId || !otherUserId) throw new Error('User IDs required');
      const { data } = await messagesService.getConversation(
        userId,
        otherUserId,
        { carId, limit: 100 }
      );
      return data.data;
    },
    enabled: !!userId && !!otherUserId,
  });
}
