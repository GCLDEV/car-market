import { formatPrice, parsePriceToNumber } from './formatPrice';

describe('formatPrice', () => {
  it('formats a numeric value as Brazilian currency', () => {
    expect(formatPrice(129900).replace(/\u00a0/g, ' ')).toBe('R$ 129.900,00');
  });

  it('formats a numeric string as Brazilian currency', () => {
    expect(formatPrice('45990.5').replace(/\u00a0/g, ' ')).toBe('R$ 45.990,50');
  });

  it('formats zero', () => {
    expect(formatPrice(0).replace(/\u00a0/g, ' ')).toBe('R$ 0,00');
  });
});

describe('parsePriceToNumber', () => {
  it('parses an empty value as zero', () => {
    expect(parsePriceToNumber('')).toBe(0);
    expect(parsePriceToNumber('   ')).toBe(0);
  });

  it('parses a masked price into reais', () => {
    expect(parsePriceToNumber('R$ 1.234,56')).toBe(1234.56);
  });

  it('parses a price without cents', () => {
    expect(parsePriceToNumber('R$ 90.000')).toBe(900);
  });
});
