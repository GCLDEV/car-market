/**
 * Tipos para notificações.
 * Quando a API estiver pronta, atualize conforme o contrato.
 */

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'MESSAGE' | 'CAR_UPDATE' | 'FAVORITE' | 'OTHER';
  readAt: string | null;
  createdAt: string;
  data?: Record<string, unknown>;
}
