import {
  disconnectSocket,
  emitTypingStart,
  emitTypingStop,
  getSocket,
  onMessageNew,
  onTypingStart,
  onTypingStop,
} from './socketService';
import { io, socketMock } from '@test-utils/socketMock';

describe('socketService', () => {
  beforeEach(() => {
    disconnectSocket();
    socketMock.reset();
    io.mockClear();
  });

  afterEach(() => {
    disconnectSocket();
  });

  it('does not connect without a token', () => {
    expect(getSocket(null)).toBeNull();
    expect(io).not.toHaveBeenCalled();
  });

  it('connects to the messages namespace with the token', () => {
    const socket = getSocket('token-123');

    expect(socket).toBe(socketMock);
    expect(io).toHaveBeenCalledWith(
      expect.stringMatching(/\/messages$/),
      expect.objectContaining({ auth: { token: 'token-123' } }),
    );
  });

  it('reuses the existing socket', () => {
    const first = getSocket('token-123');
    const second = getSocket('token-123');

    expect(second).toBe(first);
    expect(io).toHaveBeenCalledTimes(1);
  });

  it('disconnects and clears the cached socket', () => {
    getSocket('token-123');

    disconnectSocket();

    expect(socketMock.disconnectSpy).toHaveBeenCalledTimes(1);
    expect(io).toHaveBeenCalledTimes(1);

    getSocket('token-123');
    expect(io).toHaveBeenCalledTimes(2);
  });

  it('delivers and unsubscribes message:new listeners', () => {
    getSocket('token-123');
    const listener = jest.fn();
    const unsubscribe = onMessageNew(listener);

    socketMock.emit('message:new', { id: 'message-1' });
    unsubscribe();
    socketMock.emit('message:new', { id: 'message-2' });

    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith({ id: 'message-1' });
  });

  it('delivers typing start and stop events', () => {
    getSocket('token-123');
    const onStart = jest.fn();
    const onStop = jest.fn();
    const unsubscribeStart = onTypingStart(onStart);
    const unsubscribeStop = onTypingStop(onStop);

    socketMock.emit('typing:start', { carId: 'car-1', senderId: 'user-2' });
    socketMock.emit('typing:stop', { carId: 'car-1', senderId: 'user-2' });

    expect(onStart).toHaveBeenCalledWith({ carId: 'car-1', senderId: 'user-2' });
    expect(onStop).toHaveBeenCalledWith({ carId: 'car-1', senderId: 'user-2' });

    unsubscribeStart();
    unsubscribeStop();
    socketMock.emit('typing:start', { carId: 'car-1', senderId: 'user-2' });
    expect(onStart).toHaveBeenCalledTimes(1);
  });

  it('emits typing events through the socket', () => {
    getSocket('token-123');

    emitTypingStart({ carId: 'car-1', receiverId: 'user-2', senderName: 'Maria' });
    emitTypingStop({ carId: 'car-1', receiverId: 'user-2' });

    expect(socketMock.emitSpy).toHaveBeenCalledWith('typing:start', {
      carId: 'car-1',
      receiverId: 'user-2',
      senderName: 'Maria',
    });
    expect(socketMock.emitSpy).toHaveBeenCalledWith('typing:stop', {
      carId: 'car-1',
      receiverId: 'user-2',
    });
  });

  it('returns no-op unsubscribers when there is no socket', () => {
    const unsubscribe = onMessageNew(jest.fn());

    expect(() => unsubscribe()).not.toThrow();
  });
});
