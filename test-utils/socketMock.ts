import { EventEmitter } from 'node:events';

export class MockSocket extends EventEmitter {
  connected = true;
  disconnected = false;
  auth: Record<string, string> | undefined;
  emitSpy = jest.fn();
  disconnectSpy = jest.fn(() => {
    this.connected = false;
    this.disconnected = true;
  });
  connectSpy = jest.fn(() => {
    this.connected = true;
    this.disconnected = false;
    return this;
  });

  override emit(event: string, ...args: unknown[]) {
    this.emitSpy(event, ...args);
    return super.emit(event, ...args);
  }

  disconnect() {
    this.disconnectSpy();
    return this;
  }

  connect() {
    return this.connectSpy();
  }

  reset() {
    this.removeAllListeners();
    this.connected = true;
    this.disconnected = false;
    this.auth = undefined;
    this.emitSpy.mockClear();
    this.disconnectSpy.mockClear();
    this.connectSpy.mockClear();
  }
}

export const socketMock = new MockSocket();
export const io = jest.fn(() => socketMock);
export class Socket {}
