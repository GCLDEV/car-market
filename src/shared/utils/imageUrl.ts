const UPLOADS_BASE =
  process.env.EXPO_PUBLIC_UPLOADS_BASE_URL || process.env.EXPO_PUBLIC_API_URL || '';

/**
 * Retorna a URL da imagem pronta para exibição.
 * Reescreve URLs com localhost para UPLOADS_BASE (ex.: ngrok), para que
 * as imagens carreguem no celular quando a API devolve URL do servidor local.
 */
export function getDisplayImageUrl(uri: string | null | undefined): string | null {
  if (!uri || !uri.trim()) return null;
  const trimmed = uri.trim();
  if (trimmed.startsWith('file:')) return trimmed;
  if (!UPLOADS_BASE) return trimmed;
  try {
    if (/localhost|127\.0\.0\.1/i.test(trimmed)) {
      const pathname = new URL(trimmed).pathname;
      const suffix = pathname.includes('/api/') ? pathname.replace(/^\/api/, '') : pathname;
      const base = UPLOADS_BASE.replace(/\/$/, '');
      return `${base}${suffix.startsWith('/') ? suffix : `/${suffix}`}`;
    }
  } catch {
    // ignore
  }
  return trimmed;
}
