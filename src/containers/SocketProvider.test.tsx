import React from 'react';
import { Text } from 'react-native';
import { waitFor } from '@testing-library/react-native';
import { QueryClientProvider } from '@tanstack/react-query';
import { SocketProvider } from './SocketProvider';
import { createTestQueryClient, renderWithProviders } from '@test-utils/render';
import { resetAllStores } from '@test-utils/resetStores';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { buildUser } from '@test-utils/factories';
import { socketMock, io } from '@test-utils/socketMock';

describe('SocketProvider', () => {
  beforeEach(async () => {
    await resetAllStores();
    io.mockClear();
  });

  it('does not connect while unauthenticated', async () => {
    await renderWithProviders(
      <SocketProvider>
        <Text>child</Text>
      </SocketProvider>,
    );

    expect(io).not.toHaveBeenCalled();
  });

  it('connects and invalidates message queries on new messages', async () => {
    const queryClient = createTestQueryClient();
    const invalidate = jest.spyOn(queryClient, 'invalidateQueries');
    useAuthStore.getState().setAuth('token-123', buildUser());

    await renderWithProviders(
      <QueryClientProvider client={queryClient}>
        <SocketProvider>
          <Text>child</Text>
        </SocketProvider>
      </QueryClientProvider>,
    );

    await waitFor(() => expect(io).toHaveBeenCalledTimes(1));
    socketMock.emit('message:new', { id: 'message-1' });

    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['messages'] });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['conversations'] });
  });

  it('disconnects on unmount', async () => {
    useAuthStore.getState().setAuth('token-123', buildUser());

    const { unmount } = await renderWithProviders(
      <SocketProvider>
        <Text>child</Text>
      </SocketProvider>,
    );
    await waitFor(() => expect(io).toHaveBeenCalledTimes(1));

    await unmount();

    expect(socketMock.disconnectSpy).toHaveBeenCalledTimes(1);
  });
});
