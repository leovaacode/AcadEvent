import { describe, it, expect, vi } from 'vitest';
import express from 'express';
import request from 'supertest';

import app from '../src/app.js';
import { AppError } from '../src/errors/app.error.js';
import { errorHandler } from '../src/middlewares/error.middleware.js';

describe('Tratamento de erros', () => {
  it('deve retornar 404 para uma rota inexistente', async () => {
    const response = await request(app).get('/rota-inexistente');

    expect(response.status).toBe(404);
    expect(response.body.error).toBe('Rota não encontrada');
  });

  it('deve retornar 400 para um JSON inválido', async () => {
    const response = await request(app)
      .post('/api/v1')
      .set('Content-Type', 'application/json')
      .send('{"name":');

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('JSON inválido');
  });

  it('deve tratar um erro personalizado', async () => {
    const testApp = express();

    testApp.get('/error', () => {
      throw new AppError('Operação não permitida', 403);
    });

    testApp.use(errorHandler);

    const response = await request(testApp).get('/error');

    expect(response.status).toBe(403);
    expect(response.body.error).toBe('Operação não permitida');
  });

  it('não deve expor detalhes de erros internos', async () => {
    const logger = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      const testApp = express();

      testApp.get('/error', () => {
        throw new Error('Informação interna sensível');
      });

      testApp.use(errorHandler);

      const response = await request(testApp).get('/error');

      expect(response.status).toBe(500);
      expect(response.body).toEqual({
        error: 'Erro interno do servidor',
      });
    } finally {
      logger.mockRestore();
    }
  });
});
