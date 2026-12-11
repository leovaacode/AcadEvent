import { z } from 'zod';

export const registrationIdSchema = z.object({
  id: z.string().uuid('Identificador de inscrição inválido'),
});

export const attendanceSchema = z.object({
  attended: z.boolean(),
});
