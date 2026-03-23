import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SocketProvider } from './SocketProvider';
import { PushProvider } from './PushProvider';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 1000 * 60 * 5,
    },
  },
});

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <KeyboardProvider statusBarTranslucent navigationBarTranslucent>
        <SocketProvider>
          <PushProvider>{children}</PushProvider>
        </SocketProvider>
      </KeyboardProvider>
    </QueryClientProvider>
  );
}
