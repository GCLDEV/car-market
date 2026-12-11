import { loginSchema } from './loginSchema';

describe('loginSchema', () => {
  it('accepts a valid email and password', () => {
    const result = loginSchema.safeParse({
      email: 'maria@example.com',
      password: 'Senha@123',
    });

    expect(result.success).toBe(true);
  });

  it('rejects an empty email', () => {
    const result = loginSchema.safeParse({ email: '', password: 'Senha@123' });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe('E-mail é obrigatório');
  });

  it('rejects a malformed email', () => {
    const result = loginSchema.safeParse({
      email: 'not-an-email',
      password: 'Senha@123',
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe('E-mail inválido');
  });

  it('rejects a short password', () => {
    const result = loginSchema.safeParse({
      email: 'maria@example.com',
      password: '1234567',
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe(
      'Senha deve ter pelo menos 8 caracteres',
    );
  });
});
