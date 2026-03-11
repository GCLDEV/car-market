import { api } from './api';
import type { ApiResponse } from '@/shared/types/api';

export const uploadService = {
  image: async (uri: string): Promise<string> => {
    const formData = new FormData();
    const filename = uri.split('/').pop() ?? `image-${Date.now()}.jpg`;
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';

    formData.append('file', {
      uri,
      name: filename,
      type,
    } as unknown as Blob);

    const { data } = await api.post<ApiResponse<{ url: string; filename: string }>>(
      '/upload/image',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    const body = data as ApiResponse<{ url: string }>;
    return body.data.url;
  },
};
