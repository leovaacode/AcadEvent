import { z } from 'zod';

export const eventSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(5, 'Informe um título com pelo menos 5 caracteres.')
      .max(150, 'O título deve ter até 150 caracteres.'),

    description: z
      .string()
      .trim()
      .min(10, 'Informe uma descrição com pelo menos 10 caracteres.')
      .max(3000, 'A descrição deve ter até 3000 caracteres.'),

    location: z
      .string()
      .trim()
      .min(3, 'Informe o local do evento.')
      .max(200, 'O local deve ter até 200 caracteres.'),

    startDate: z
      .string()
      .min(1, 'Informe a data de início.')
      .refine(
        (value) => Number.isFinite(Date.parse(value)),
        'Informe uma data válida.',
      ),

    endDate: z
      .string()
      .min(1, 'Informe a data de encerramento.')
      .refine(
        (value) => Number.isFinite(Date.parse(value)),
        'Informe uma data válida.',
      ),

    capacity: z
      .number()
      .int('Informe um número inteiro.')
      .min(1, 'Informe pelo menos uma vaga.')
      .max(100000, 'O limite é de 100.000 vagas.'),

    workload: z
      .number()
      .int('Informe um número inteiro.')
      .min(1, 'Informe pelo menos uma hora.')
      .max(1000, 'O limite é de 1.000 horas.'),
  })
  .refine(
    (data) =>
      new Date(data.endDate) > new Date(data.startDate),
    {
      message: 'O encerramento deve ocorrer após o início.',
      path: ['endDate'],
    },
  );

export const eventImageSchema = z
  .instanceof(File)
  .refine(
    (file) =>
      ['image/jpeg', 'image/png', 'image/webp'].includes(
        file.type,
      ),
    'Utilize uma imagem JPEG, PNG ou WebP.',
  )
  .refine(
    (file) => file.size <= 3 * 1024 * 1024,
    'A imagem deve possuir até 3 MB.',
  );