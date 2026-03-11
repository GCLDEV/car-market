import { unmaskMoney } from './masks';

export function formatPrice(value: string | number): string {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(num);
}

/** Converte valor mascarado (R$ 1.234,56) para número em reais */
export function parsePriceToNumber(value: string): number {
  if (!value?.trim()) return 0;
  return unmaskMoney(value) / 100;
}
