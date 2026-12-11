import { describe, it, expect } from 'vitest';
import request from 'supertest';

import app from '../src/app.js';

describe('Documentação OpenAPI', () => {
  it('deve disponibilizar a interface Swagger', async () => {
    const response = await request(app).get('/docs/');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('text/html');

    expect(response.text).toContain('AcadEvent | Documentação da API');
    expect(response.text).toContain('id="swagger-ui"');
    expect(response.text).toContain('swagger-ui-bundle.js');
    expect(response.text).toContain('swagger-ui-init.js');
  });

  it('deve disponibilizar a especificação OpenAPI', async () => {
    const response = await request(app).get('/docs/openapi.json');

    expect(response.status).toBe(200);
    expect(response.body.openapi).toBe('3.0.3');
    expect(response.body.info.title).toBe('AcadEvent API');
  });

  it('deve documentar a autenticação Bearer', async () => {
    const response = await request(app).get('/docs/openapi.json');

    expect(response.body.components.securitySchemes.bearerAuth).toEqual({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
    });
  });

  it('deve documentar as 22 operações da API', async () => {
    const response = await request(app).get('/docs/openapi.json');

    const operations = Object.values(response.body.paths).reduce(
      (total, path) => total + Object.keys(path).length,
      0,
    );

    expect(operations).toBe(22);
  });

  it('deve documentar o upload multipart', async () => {
    const response = await request(app).get('/docs/openapi.json');

    const upload = response.body.paths['/events/{id}/image'].post;

    expect(upload.requestBody.content['multipart/form-data'].schema.properties.image).toEqual({
      type: 'string',
      format: 'binary',
    });
  });

  it('deve redirecionar a página inicial para o Swagger', async () => {
    const response = await request(app).get('/');

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe('/docs/');
  });
});
