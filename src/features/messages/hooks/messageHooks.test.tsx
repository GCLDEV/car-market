import React from 'react';
import { renderHook, waitFor } from '@testing-library/react-native';
import { QueryClientProvider } from '@tanstack/react-query';
import { createTestQueryClient } from '@test-utils/render';
import { useConversations } from './useConversations';
import { useMessages } from './useMessages';
import { useSendMessage } from './useSendMessage';

function makeWrapper(queryClient = createTestQueryClient()) {
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  };
}

describe('message hooks', () => {
  it('loads the conversations of a user', async () => {
    const { result } = await renderHook(() => useConversations('user-1'), {
      wrapper: makeWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(2);
  });

  it('does not load conversations without a user', async () => {
    const { result } = await renderHook(() => useConversations(undefined), {
      wrapper: makeWrapper(),
    });

    expect(result.current.fetchStatus).toBe('idle');
  });

  it('loads a conversation with another user', async () => {
    const { result } = await renderHook(
      () => useMessages('user-1', 'user-2', 'car-1'),
      { wrapper: makeWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.data).toHaveLength(2);
  });

  it('sends a message and invalidates the conversation query', async () => {
    const queryClient = createTestQueryClient();
    const invalidate = jest.spyOn(queryClient, 'invalidateQueries');
    const { result } = await renderHook(() => useSendMessage(), {
      wrapper: makeWrapper(queryClient),
    });

    await result.current.mutateAsync({
      content: 'Olá',
      senderId: 'user-1',
      receiverId: 'user-2',
      carId: 'car-1',
    });

    expect(invalidate).toHaveBeenCalledWith({
      queryKey: ['messages', 'user-1', 'user-2', 'car-1'],
    });
  });
});
