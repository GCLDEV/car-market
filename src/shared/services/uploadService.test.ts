import { uploadService } from './uploadService';

describe('uploadService', () => {
  const originalFetch = global.fetch;
  const originalFormData = global.FormData;

  afterEach(() => {
    global.fetch = originalFetch;
    global.FormData = originalFormData;
    jest.resetModules();
  });

  beforeEach(() => {
    global.FormData = class {
      append = jest.fn();
    } as unknown as typeof FormData;
  });

  it('requires authentication when uploading through the API', async () => {
    await expect(uploadService.image('file:///tmp/car.jpg')).rejects.toThrow(
      'Faça login para enviar imagens',
    );
  });

  describe('with Cloudinary configured', () => {
    function loadWithCloudinary() {
      process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME = 'demo';
      process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET = 'preset';
      jest.resetModules();
      return require('./uploadService') as typeof import('./uploadService');
    }

    it('returns the secure URL from Cloudinary', async () => {
      const { uploadService: service } = loadWithCloudinary();
      global.fetch = jest.fn(async () => ({
        ok: true,
        json: async () => ({ secure_url: 'https://res.cloudinary.com/car.jpg' }),
      })) as unknown as typeof fetch;

      await expect(service.image('file:///tmp/car.jpg')).resolves.toBe(
        'https://res.cloudinary.com/car.jpg',
      );
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('https://api.cloudinary.com/v1_1/demo/image/upload'),
        expect.objectContaining({ method: 'POST' }),
      );
    });

    it('throws the Cloudinary error message on failure', async () => {
      const { uploadService: service } = loadWithCloudinary();
      global.fetch = jest.fn(async () => ({
        ok: false,
        status: 400,
        json: async () => ({ error: { message: 'Invalid preset' } }),
      })) as unknown as typeof fetch;

      await expect(service.image('file:///tmp/car.jpg')).rejects.toThrow(
        'Invalid preset',
      );
    });

    it('falls back to the HTTP status when Cloudinary sends no message', async () => {
      const { uploadService: service } = loadWithCloudinary();
      global.fetch = jest.fn(async () => ({
        ok: false,
        status: 500,
        json: async () => ({}),
      })) as unknown as typeof fetch;

      await expect(service.image('file:///tmp/car.jpg')).rejects.toThrow(
        'Cloudinary 500',
      );
    });
  });

  describe('without Cloudinary', () => {
    it('uploads through the API using the access token', async () => {
      delete process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
      delete process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
      jest.resetModules();
      const { uploadService: service } = require('./uploadService') as typeof import('./uploadService');
      const { api } = require('./api') as typeof import('./api');
      const { useAuthStore: store } = require('@/features/auth/stores/authStore') as typeof import('@/features/auth/stores/authStore');
      const post = jest.spyOn(api, 'post').mockResolvedValue({
        data: {
          statusCode: 201,
          data: { url: 'https://cdn.example.com/uploaded.jpg', filename: 'car.jpg' },
          timestamp: '',
        },
      } as never);
      store.getState().setAuth('token-123', {
        id: 'user-1',
        name: 'Maria',
        email: 'maria@example.com',
        phone: null,
        role: 'BUYER',
      });

      await expect(service.image('file:///tmp/car.jpg')).resolves.toBe(
        'https://cdn.example.com/uploaded.jpg',
      );
      expect(post).toHaveBeenCalledWith(
        '/upload/image',
        expect.anything(),
        expect.objectContaining({
          headers: expect.objectContaining({ Authorization: 'Bearer token-123' }),
        }),
      );
      post.mockRestore();
    });
  });
});
