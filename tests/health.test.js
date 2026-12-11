import { describe, it, expect } from 'vitest';
import request from 'supertest';

import app from '../src/app.js';

describe('AcadEvent API', () => {
  it('deve retornar as informações da API', async () => {
    const response = await request(app).get('/api/v1');

    expect(response.status).toBe(200);
    expect(response.body.name).toBe('AcadEvent');
    expect(response.body.version).toBe('1.0.0');
  });

  it('deve retornar o status de funcionamento da API', async () => {
    const response = await request(app).get('/api/v1/health');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  it('deve retornar erro 404 para uma rota inexistente', async () => {
    const response = await request(app).get('/api/v1/inexistente');

    expect(response.status).toBe(404);
    expect(response.body.error).toBe('Rota não encontrada');
  });
});
