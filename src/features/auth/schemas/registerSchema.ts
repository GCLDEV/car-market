import { z } from 'zod';

export const registerSchema = z
  .object({
    name: z
      .string()
      .min(1, 'Nome é obrigatório')
      .max(200, 'Nome muito longo'),
    email: z
      .string()
      .min(1, 'E-mail é obrigatório')
      .email('E-mail inválido'),
    password: z
      .string()
      .min(8, 'Mínimo de 8 caracteres')
      .max(128)
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
        '1 maiúscula, 1 minúscula, 1 número e 1 especial (@$!%*?&)',
      ),
    confirmPassword: z.string().min(1, 'Confirme sua senha'),
    phone: z.string().max(20).optional().or(z.literal('')),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não coincidem',
    path: ['confirmPassword'],
  });

export type RegisterFormData = z.infer<typeof registerSchema>;

export const stepFields: (keyof RegisterFormData)[][] = [
  ['name', 'email'],
  ['password', 'confirmPassword'],
  ['phone'],
];

export const TOTAL_STEPS = stepFields.length;
