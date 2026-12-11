import { z } from 'zod';

export const userIdSchema = z.object({
  id: z.string().uuid('Identificador de usuário inválido'),
});

export const updateRoleSchema = z.object({
  role: z.enum(['PARTICIPANT', 'ORGANIZER', 'ADMIN']),
});
