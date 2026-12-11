import { z } from 'zod';

const eventFields = {
  title: z
    .string()
    .trim()
    .min(5, 'O título deve possuir pelo menos 5 caracteres')
    .max(150, 'Título muito longo'),

  description: z
    .string()
    .trim()
    .min(10, 'A descrição deve possuir pelo menos 10 caracteres')
    .max(3000, 'Descrição muito longa'),

  location: z.string().trim().min(3, 'Local inválido').max(200),

  startDate: z.coerce.date(),

  endDate: z.coerce.date(),

  capacity: z.number().int().min(1, 'O evento deve possuir pelo menos uma vaga').max(100000),

  workload: z.number().int().min(1, 'A carga horária deve ser positiva').max(1000),
};

export const createEventSchema = z
  .object(eventFields)
  .refine((data) => data.endDate > data.startDate, {
    message: 'A data de término deve ser posterior à data de início',
    path: ['endDate'],
  });

export const updateEventSchema = createEventSchema;

export const eventIdSchema = z.object({
  id: z.string().uuid('Identificador de evento inválido'),
});

export const listEventsSchema = z.object({
  page: z.coerce.number().int().min(1).max(100000).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),

  search: z.string().trim().max(150).optional(),

  status: z.enum(['upcoming', 'ongoing', 'finished']).optional(),
});
