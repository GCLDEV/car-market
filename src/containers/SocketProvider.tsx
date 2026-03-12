import React, { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/features/auth/stores/authStore';
import {
  getSocket,
  disconnectSocket,
  onMessageNew,
} from '@/shared/services/socketService';

/**
 * Conecta o socket quando o usuário está autenticado e invalida
 * as queries de mensagens/conversas ao receber mensagens em tempo real.
 */
export function SocketProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const token = useAuthStore((s) => s.token);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      disconnectSocket();
      return;
    }

    const socket = getSocket(token);
    if (!socket) return;

    const unsubscribe = onMessageNew((message: unknown) => {
      if (!mounted.current) return;
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    });

    return () => {
      unsubscribe();
      disconnectSocket();
    };
  }, [isAuthenticated, token, queryClient]);

  return <>{children}</>;
}
