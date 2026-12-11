import {
  maskCEP,
  maskCNPJ,
  maskCPF,
  maskGeneric,
  maskMoney,
  maskPhone,
  maskPlate,
  unmask,
  unmaskMoney,
} from './masks';

describe('maskPhone', () => {
  it('formats a mobile phone progressively', () => {
    expect(maskPhone('119')).toBe('(11) 9');
    expect(maskPhone('11999')).toBe('(11) 999');
    expect(maskPhone('119999')).toBe('(11) 9999');
    expect(maskPhone('1199999')).toBe('(11) 9999-9');
    expect(maskPhone('11999999999')).toBe('(11) 99999-9999');
  });

  it('formats a landline phone', () => {
    expect(maskPhone('1133334444')).toBe('(11) 3333-4444');
  });

  it('drops non-digit characters and limits to 11 digits', () => {
    expect(maskPhone('(11) 99999-9999 extra 123')).toBe('(11) 99999-9999');
  });

  it('returns an empty string when there are no digits', () => {
    expect(maskPhone('abc')).toBe('');
  });
});

describe('maskMoney', () => {
  it('formats digits as BRL with cents', () => {
    expect(maskMoney('123456')).toBe('R$ 1.234,56');
  });

  it('returns empty for empty input', () => {
    expect(maskMoney('')).toBe('');
  });
});

describe('unmaskMoney', () => {
  it('returns raw cents', () => {
    expect(unmaskMoney('R$ 1.234,56')).toBe(123456);
  });

  it('returns zero when there are no digits', () => {
    expect(unmaskMoney('R$')).toBe(0);
  });
});

describe('maskCPF and maskCNPJ', () => {
  it('formats a CPF', () => {
    expect(maskCPF('12345678900')).toBe('123.456.789-00');
  });

  it('formats a CNPJ', () => {
    expect(maskCNPJ('12345678000190')).toBe('12.345.678/0001-90');
  });
});

describe('maskCEP and maskPlate', () => {
  it('formats a CEP', () => {
    expect(maskCEP('12345678')).toBe('12345-678');
  });

  it('formats a Mercosul plate', () => {
    expect(maskPlate('abc1d23')).toBe('ABC-1D23');
  });
});

describe('maskGeneric and unmask', () => {
  it('applies a custom pattern with # placeholders', () => {
    expect(maskGeneric('123456', '##.##-##')).toBe('12.34-56');
  });

  it('strips any mask returning only digits', () => {
    expect(unmask('(11) 99999-9999')).toBe('11999999999');
  });
});
