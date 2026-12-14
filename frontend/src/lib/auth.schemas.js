import { z } from 'zod';

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email('Informe um e-mail válido.');

export const loginSchema = z.object({
  email: emailSchema,

  password: z
    .string()
    .min(1, 'Informe sua senha.'),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, 'Informe pelo menos 3 caracteres.')
      .max(100, 'Informe no máximo 100 caracteres.'),

    email: emailSchema,

    password: z
      .string()
      .min(8, 'A senha deve possuir pelo menos 8 caracteres.')
      .refine(
        (value) => new TextEncoder().encode(value).length <= 72,
        'A senha não pode ultrapassar 72 bytes.',
      ),

    confirmPassword: z
      .string()
      .min(1, 'Confirme sua senha.'),
  })
  .refine(
    (data) => data.password === data.confirmPassword,
    {
      message: 'As senhas não coincidem.',
      path: ['confirmPassword'],
    },
  );