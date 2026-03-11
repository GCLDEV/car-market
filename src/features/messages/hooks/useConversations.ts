import { useQuery } from '@tanstack/react-query';
import { messagesService } from '../services/messagesService';

export function useConversations(userId: string | undefined) {
  return useQuery({
    queryKey: ['conversations', userId],
    queryFn: async () => {
      if (!userId) throw new Error('User ID required');
      const { data } = await messagesService.getConversations(userId);
      return data.data;
    },
    enabled: !!userId,
  });
}
