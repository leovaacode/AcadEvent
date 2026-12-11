import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import { z } from 'zod';

import { validate } from '../src/middlewares/validate.middleware.js';
import { errorHandler } from '../src/middlewares/error.middleware.js';

const schema = z.object({
  name: z.string().trim().min(3, 'Nome muito curto'),
  email: z.string().email('E-mail inválido'),
  age: z.number().int().positive('Idade inválida'),
});

const testApp = express();

testApp.use(express.json());

testApp.post('/validation', validate(schema), (req, res) => {
  return res.status(200).json(req.validated.body);
});

testApp.use(errorHandler);

describe('Validação de dados com Zod', () => {
  it('deve aceitar dados válidos', async () => {
    const response = await request(testApp).post('/validation').send({
      name: 'Leonardo',
      email: 'teste@example.com',
      age: 22,
    });

    expect(response.status).toBe(200);
    expect(response.body.name).toBe('Leonardo');
  });

  it('deve rejeitar um e-mail inválido', async () => {
    const response = await request(testApp).post('/validation').send({
      name: 'Leonardo',
      email: 'email-invalido',
      age: 22,
    });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Dados inválidos');

    expect(response.body.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          field: 'email',
        }),
      ]),
    );
  });

  it('deve rejeitar campos obrigatórios ausentes', async () => {
    const response = await request(testApp).post('/validation').send({});

    expect(response.status).toBe(400);
    expect(response.body.details).toHaveLength(3);
  });

  it('deve rejeitar valores numéricos inválidos', async () => {
    const response = await request(testApp).post('/validation').send({
      name: 'Leonardo',
      email: 'teste@example.com',
      age: -10,
    });

    expect(response.status).toBe(400);
  });

  it('deve retornar somente os campos permitidos', async () => {
    const response = await request(testApp).post('/validation').send({
      name: 'Leonardo',
      email: 'teste@example.com',
      age: 22,
      role: 'ADMIN',
    });

    expect(response.status).toBe(200);
    expect(response.body).not.toHaveProperty('role');
  });
});
