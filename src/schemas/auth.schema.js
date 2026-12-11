import { z } from 'zod';

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'O nome deve possuir pelo menos 3 caracteres')
    .max(100, 'Nome muito longo'),

  email: z.string().trim().toLowerCase().email('E-mail inválido').max(254),

  password: z
    .string()
    .min(8, 'A senha deve possuir pelo menos 8 caracteres')
    .refine(
      (value) => Buffer.byteLength(value, 'utf8') <= 72,
      'A senha deve possuir no máximo 72 bytes',
    ),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('E-mail inválido').max(254),

  password: z
    .string()
    .min(1, 'A senha é obrigatória')
    .refine((value) => Buffer.byteLength(value, 'utf8') <= 72, 'Senha inválida'),
});
