import { api } from './api';
import type { ApiResponse } from '@/shared/types/api';
import { useAuthStore } from '@/features/auth/stores/authStore';

const CLOUDINARY_CLOUD = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_PRESET = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

/** Upload direto ao Cloudinary (evita ngrok/timeout com arquivos grandes) */
async function uploadToCloudinary(uri: string, filename: string, type: string): Promise<string> {
  const formData = new FormData();
  formData.append('file', { uri, name: filename, type } as unknown as Blob);
  formData.append('upload_preset', CLOUDINARY_PRESET!);

  const url = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/image/upload`;
  const res = await fetch(url, {
    method: 'POST',
    body: formData,
    // Não definir Content-Type — fetch define multipart com boundary
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message ?? `Cloudinary ${res.status}`);
  }
  const data = await res.json();
  return data.secure_url;
}

/** Upload via API (usa quando Cloudinary direto não está configurado) */
async function uploadViaApi(uri: string, filename: string, type: string): Promise<string> {
  const token = useAuthStore.getState().token;
  if (!token) throw new Error('Faça login para enviar imagens');

  const formData = new FormData();
  formData.append('file', { uri, name: filename, type } as unknown as Blob);

  const { data } = await api.post<ApiResponse<{ url: string; filename: string }>>(
    '/upload/image',
    formData,
    { headers: { Authorization: `Bearer ${token}` }, timeout: 30000 }
  );
  return (data as ApiResponse<{ url: string }>).data.url;
}

export const uploadService = {
  image: async (uri: string): Promise<string> => {
    const filename = uri.split('/').pop() ?? `image-${Date.now()}.jpg`;
    const ext = filename.toLowerCase().match(/\.(jpe?g|png|gif|webp)$/)?.[1] ?? 'jpg';
    const type = (ext === 'jpg' || ext === 'jpeg') ? 'image/jpeg' : `image/${ext}`;

    console.log('[Upload] Enviando:', { filename, type, via: CLOUDINARY_PRESET ? 'Cloudinary' : 'API' });

    try {
      const url = CLOUDINARY_CLOUD && CLOUDINARY_PRESET
        ? await uploadToCloudinary(uri, filename, type)
        : await uploadViaApi(uri, filename, type);
      console.log('[Upload] ✓ Sucesso');
      return url;
    } catch (err: unknown) {
      const e = err as { code?: string; message?: string; response?: { status?: number } };
      console.error('[Upload] Erro:', { code: e?.code, message: e?.message, status: e?.response?.status });
      throw err;
    }
  },
};
