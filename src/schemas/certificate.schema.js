import { z } from 'zod';

export const certificateCodeSchema = z.object({
  code: z.string().uuid('Código de certificado inválido'),
});
