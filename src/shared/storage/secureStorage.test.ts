import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { secureStorage } from './secureStorage';

describe('secureStorage (native)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    Platform.OS = 'ios';
  });

  it('reads a value from SecureStore', async () => {
    jest.mocked(SecureStore.getItemAsync).mockResolvedValueOnce('stored-value');

    await expect(secureStorage.getItem('token')).resolves.toBe('stored-value');
    expect(SecureStore.getItemAsync).toHaveBeenCalledWith('token');
  });

  it('returns null when reading fails', async () => {
    jest.mocked(SecureStore.getItemAsync).mockRejectedValueOnce(new Error('boom'));

    await expect(secureStorage.getItem('token')).resolves.toBeNull();
  });

  it('writes a value to SecureStore', async () => {
    await secureStorage.setItem('token', 'value');

    expect(SecureStore.setItemAsync).toHaveBeenCalledWith('token', 'value');
  });

  it('propagates write failures', async () => {
    jest.mocked(SecureStore.setItemAsync).mockRejectedValueOnce(new Error('disk full'));

    await expect(secureStorage.setItem('token', 'value')).rejects.toThrow('disk full');
  });

  it('removes a value from SecureStore', async () => {
    await secureStorage.removeItem('token');

    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('token');
  });

  it('propagates remove failures', async () => {
    jest.mocked(SecureStore.deleteItemAsync).mockRejectedValueOnce(new Error('nope'));

    await expect(secureStorage.removeItem('token')).rejects.toThrow('nope');
  });
});

describe('secureStorage (web fallback)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    Platform.OS = 'web';
  });

  afterEach(() => {
    Platform.OS = 'ios';
  });

  it('reads and writes through AsyncStorage', async () => {
    await secureStorage.setItem('token', 'web-value');
    await expect(secureStorage.getItem('token')).resolves.toBe('web-value');
    await secureStorage.removeItem('token');
    await expect(secureStorage.getItem('token')).resolves.toBeNull();

    expect(AsyncStorage.setItem).toHaveBeenCalledWith('token', 'web-value');
    expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
  });
});
