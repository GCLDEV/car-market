import {
  registerSchema,
  stepFields,
  TOTAL_STEPS,
} from './registerSchema';

const validData = {
  name: 'Maria Oliveira',
  email: 'maria@example.com',
  password: 'Senha@123',
  confirmPassword: 'Senha@123',
  phone: '(11) 99999-1234',
};

describe('registerSchema', () => {
  it('accepts valid registration data', () => {
    expect(registerSchema.safeParse(validData).success).toBe(true);
  });

  it('accepts an empty optional phone', () => {
    expect(
      registerSchema.safeParse({ ...validData, phone: '' }).success,
    ).toBe(true);
  });

  it('requires a name', () => {
    const result = registerSchema.safeParse({ ...validData, name: '' });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe('Nome é obrigatório');
  });

  it('rejects a name longer than 200 characters', () => {
    const result = registerSchema.safeParse({
      ...validData,
      name: 'a'.repeat(201),
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe('Nome muito longo');
  });

  it('requires an uppercase letter in the password', () => {
    const result = registerSchema.safeParse({
      ...validData,
      password: 'senha@123',
      confirmPassword: 'senha@123',
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toContain('1 maiúscula');
  });

  it('requires a special character in the password', () => {
    const result = registerSchema.safeParse({
      ...validData,
      password: 'Senha1234',
      confirmPassword: 'Senha1234',
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toContain('1 especial');
  });

  it('rejects a password shorter than 8 characters', () => {
    const result = registerSchema.safeParse({
      ...validData,
      password: 'Ab@1',
      confirmPassword: 'Ab@1',
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe('Mínimo de 8 caracteres');
  });

  it('rejects mismatched passwords with an error on confirmPassword', () => {
    const result = registerSchema.safeParse({
      ...validData,
      confirmPassword: 'Outra@123',
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: ['confirmPassword'],
          message: 'As senhas não coincidem',
        }),
      ]),
    );
  });
});

describe('registration steps', () => {
  it('knows the required fields of each step', () => {
    expect(stepFields).toEqual([
      ['name', 'email'],
      ['password', 'confirmPassword'],
      ['phone'],
    ]);
    expect(TOTAL_STEPS).toBe(3);
  });
});
