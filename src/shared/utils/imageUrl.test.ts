import { getDisplayImageUrl } from './imageUrl';

describe('getDisplayImageUrl', () => {
  it('returns null for empty values', () => {
    expect(getDisplayImageUrl(null)).toBeNull();
    expect(getDisplayImageUrl(undefined)).toBeNull();
    expect(getDisplayImageUrl('   ')).toBeNull();
  });

  it('keeps local file URIs untouched', () => {
    expect(getDisplayImageUrl('file:///tmp/photo.jpg')).toBe('file:///tmp/photo.jpg');
  });

  it('returns remote URLs when no uploads base is configured', () => {
    expect(getDisplayImageUrl('https://cdn.example.com/car.jpg')).toBe(
      'https://cdn.example.com/car.jpg',
    );
  });

  it('trims surrounding whitespace', () => {
    expect(getDisplayImageUrl('  https://cdn.example.com/car.jpg  ')).toBe(
      'https://cdn.example.com/car.jpg',
    );
  });

  describe('with EXPO_PUBLIC_UPLOADS_BASE_URL configured', () => {
    const originalUrl = process.env.EXPO_PUBLIC_UPLOADS_BASE_URL;
    const originalApi = process.env.EXPO_PUBLIC_API_URL;

    afterEach(() => {
      process.env.EXPO_PUBLIC_UPLOADS_BASE_URL = originalUrl;
      process.env.EXPO_PUBLIC_API_URL = originalApi;
      jest.resetModules();
    });

    function loadWith(uploadsBase: string) {
      process.env.EXPO_PUBLIC_UPLOADS_BASE_URL = uploadsBase;
      process.env.EXPO_PUBLIC_API_URL = 'http://localhost:3000/api';
      jest.resetModules();
      return require('./imageUrl') as typeof import('./imageUrl');
    }

    it('rewrites localhost URLs to the uploads base', () => {
      const { getDisplayImageUrl: resolve } = loadWith('https://ngrok.example.com');
      expect(resolve('http://localhost:3000/api/uploads/car.jpg')).toBe(
        'https://ngrok.example.com/uploads/car.jpg',
      );
    });

    it('keeps remote URLs untouched', () => {
      const { getDisplayImageUrl: resolve } = loadWith('https://ngrok.example.com');
      expect(resolve('https://res.cloudinary.com/car.jpg')).toBe(
        'https://res.cloudinary.com/car.jpg',
      );
    });
  });
});
