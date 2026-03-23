import { io, Socket } from 'socket.io-client';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';
const WS_BASE = process.env.EXPO_PUBLIC_WS_URL || API_URL.replace(/\/api\/?$/, '');
const isNgrok = WS_BASE.includes('ngrok');

let socket: Socket | null = null;

export function getSocket(token: string | null): Socket | null {
  if (!token) return null;

  if (socket) return socket;

  socket = io(`${WS_BASE}/messages`, {
    auth: { token },
    transports: ['websocket', 'polling'],
    path: '/socket.io',
    extraHeaders: isNgrok ? { 'ngrok-skip-browser-warning': '1' } : undefined,
  });

  socket.on('connect', () => {
    if (__DEV__) console.log('[Socket] Conectado');
  });

  socket.on('disconnect', (reason) => {
    if (__DEV__) console.log('[Socket] Desconectado:', reason);
  });

  socket.on('connect_error', (err) => {
    console.warn('[Socket] Erro:', err.message);
  });

  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function onMessageNew(callback: (message: unknown) => void) {
  if (!socket) return () => {};
  socket.on('message:new', callback);
  return () => socket?.off('message:new', callback);
}

export interface TypingPayload {
  carId: string;
  senderId: string;
  senderName?: string;
}

export function emitTypingStart(payload: {
  carId: string;
  receiverId: string;
  senderName?: string;
}) {
  socket?.emit('typing:start', payload);
}

export function emitTypingStop(payload: { carId: string; receiverId: string }) {
  socket?.emit('typing:stop', payload);
}

export function onTypingStart(callback: (payload: TypingPayload) => void) {
  if (!socket) return () => {};
  socket.on('typing:start', callback);
  return () => socket?.off('typing:start', callback);
}

export function onTypingStop(callback: (payload: { carId: string; senderId: string }) => void) {
  if (!socket) return () => {};
  socket.on('typing:stop', callback);
  return () => socket?.off('typing:stop', callback);
}
