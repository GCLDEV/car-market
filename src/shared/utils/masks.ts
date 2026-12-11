const ONLY_DIGITS = /\D/g;

function applyPattern(value: string, pattern: string): string {
  let i = 0;
  return pattern.replace(/#/g, () => value[i++] ?? '');
}

function digits(value: string): string {
  return value.replace(ONLY_DIGITS, '');
}

// (11) 99999-9999  or  (11) 9999-9999
export function maskPhone(value: string): string {
  const d = digits(value).slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

// R$ 1.234,56
export function maskMoney(value: string): string {
  const d = digits(value);
  if (!d) return '';
  const cents = parseInt(d, 10);
  const formatted = (cents / 100)
    .toFixed(2)
    .replace('.', ',')
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `R$ ${formatted}`;
}

// returns raw cents as number
export function unmaskMoney(value: string): number {
  return parseInt(digits(value) || '0', 10);
}

// 123.456.789-00
export function maskCPF(value: string): string {
  const d = digits(value).slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

// 12.345.678/0001-90
export function maskCNPJ(value: string): string {
  const d = digits(value).slice(0, 14);
  if (d.length <= 2) return d;
  if (d.length <= 5) return `${d.slice(0, 2)}.${d.slice(2)}`;
  if (d.length <= 8) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5)}`;
  if (d.length <= 12) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8)}`;
  return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12)}`;
}

// 12345-678
export function maskCEP(value: string): string {
  const d = digits(value).slice(0, 8);
  if (d.length <= 5) return d;
  return `${d.slice(0, 5)}-${d.slice(5)}`;
}

// ABC-1D23 (Mercosul) or ABC-1234
export function maskPlate(value: string): string {
  const clean = value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 7);
  if (clean.length <= 3) return clean;
  return `${clean.slice(0, 3)}-${clean.slice(3)}`;
}

// generic: pass any pattern with # as digit placeholder
export function maskGeneric(value: string, pattern: string): string {
  const d = digits(value);
  const maxDigits = (pattern.match(/#/g) || []).length;
  return applyPattern(d.slice(0, maxDigits), pattern)
    .replace(/[^0-9]$/, '')
    .trim();
}

// strip mask — returns only digits
export function unmask(value: string): string {
  return digits(value);
}
