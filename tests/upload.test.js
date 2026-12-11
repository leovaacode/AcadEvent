import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import request from 'supertest';

vi.mock('../src/repositories/user.repository.js', () => ({
  findUserByEmail: vi.fn(),
  findUserById: vi.fn(),
  createUser: vi.fn(),
  findAllUsers: vi.fn(),
  updateUserRole: vi.fn(),
}));

vi.mock('../src/repositories/event.repository.js', () => ({
  createEvent: vi.fn(),
  findEventById: vi.fn(),
  findAllEvents: vi.fn(),
  updateEvent: vi.fn(),
  deleteEvent: vi.fn(),
  countEventRegistrations: vi.fn(),
  runEventTransaction: vi.fn(),
  updateEventImage: vi.fn(),
}));

vi.mock('../src/config/uploadcare.js', () => ({
  uploadImage: vi.fn(),
}));

import app from '../src/app.js';

import { findUserById } from '../src/repositories/user.repository.js';

import { findEventById, updateEventImage } from '../src/repositories/event.repository.js';

import { uploadImage } from '../src/config/uploadcare.js';

import { AppError } from '../src/errors/app.error.js';
import { generateToken } from '../src/utils/token.js';

const organizer = {
  id: '550e8400-e29b-41d4-a716-446655440001',
  name: 'Organizador',
  role: 'ORGANIZER',
};

const participant = {
  id: '550e8400-e29b-41d4-a716-446655440002',
  name: 'Participante',
  role: 'PARTICIPANT',
};

const anotherOrganizer = {
  id: '550e8400-e29b-41d4-a716-446655440003',
  name: 'Outro organizador',
  role: 'ORGANIZER',
};

const admin = {
  id: '550e8400-e29b-41d4-a716-446655440004',
  name: 'Administrador',
  role: 'ADMIN',
};

const eventId = '550e8400-e29b-41d4-a716-446655440010';

const imageUrl = 'https://cdn.example.com/test-image/';

const validImage = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR0kAAAAASUVORK5CYII=',
  'base64',
);

const event = {
  id: eventId,
  title: 'Evento Acadêmico',
  organizerId: organizer.id,
  capacity: 50,
  imageUrl: null,

  _count: {
    registrations: 0,
  },
};

function authHeader(user) {
  findUserById.mockResolvedValue(user);

  return `Bearer ${generateToken(user)}`;
}

beforeEach(() => {
  vi.resetAllMocks();

  vi.stubEnv('JWT_SECRET', 'chave-exclusiva-de-testes-automatizados-acadevent');

  findEventById.mockResolvedValue(event);

  uploadImage.mockResolvedValue({
    uuid: 'test-image',
    url: imageUrl,
  });

  updateEventImage.mockResolvedValue({
    ...event,
    imageUrl,
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('Upload de imagens', () => {
  it('deve permitir o upload pelo organizador responsável', async () => {
    const response = await request(app)
      .post(`/api/v1/events/${eventId}/image`)
      .set('Authorization', authHeader(organizer))
      .attach('image', validImage, {
        filename: 'evento.png',
        contentType: 'image/png',
      });

    expect(response.status).toBe(200);
    expect(response.body.imageUrl).toBe(imageUrl);

    expect(uploadImage).toHaveBeenCalled();

    expect(updateEventImage).toHaveBeenCalledWith(eventId, imageUrl);
  });

  it('deve permitir o upload pelo administrador', async () => {
    const response = await request(app)
      .post(`/api/v1/events/${eventId}/image`)
      .set('Authorization', authHeader(admin))
      .attach('image', validImage, {
        filename: 'evento.png',
        contentType: 'image/png',
      });

    expect(response.status).toBe(200);
  });

  it('deve impedir upload sem autenticação', async () => {
    const response = await request(app)
      .post(`/api/v1/events/${eventId}/image`)
      .attach('image', validImage, 'evento.png');

    expect(response.status).toBe(401);
    expect(uploadImage).not.toHaveBeenCalled();
  });

  it('deve impedir upload por participantes', async () => {
    const response = await request(app)
      .post(`/api/v1/events/${eventId}/image`)
      .set('Authorization', authHeader(participant))
      .attach('image', validImage, 'evento.png');

    expect(response.status).toBe(403);
    expect(uploadImage).not.toHaveBeenCalled();
  });

  it('deve impedir upload por outro organizador', async () => {
    const response = await request(app)
      .post(`/api/v1/events/${eventId}/image`)
      .set('Authorization', authHeader(anotherOrganizer))
      .attach('image', validImage, 'evento.png');

    expect(response.status).toBe(403);
    expect(uploadImage).not.toHaveBeenCalled();
  });

  it('deve retornar 404 para evento inexistente', async () => {
    findEventById.mockResolvedValue(null);

    const response = await request(app)
      .post(`/api/v1/events/${eventId}/image`)
      .set('Authorization', authHeader(admin))
      .attach('image', validImage, 'evento.png');

    expect(response.status).toBe(404);
  });

  it('deve rejeitar requisição sem arquivo', async () => {
    const response = await request(app)
      .post(`/api/v1/events/${eventId}/image`)
      .set('Authorization', authHeader(admin));

    expect(response.status).toBe(400);
  });

  it('deve rejeitar formatos não permitidos', async () => {
    const response = await request(app)
      .post(`/api/v1/events/${eventId}/image`)
      .set('Authorization', authHeader(admin))
      .attach('image', Buffer.from('Arquivo de texto'), 'arquivo.txt');

    expect(response.status).toBe(415);
    expect(uploadImage).not.toHaveBeenCalled();
  });

  it('deve rejeitar arquivos disfarçados de imagem', async () => {
    const response = await request(app)
      .post(`/api/v1/events/${eventId}/image`)
      .set('Authorization', authHeader(admin))
      .attach('image', Buffer.from('Conteúdo inválido'), {
        filename: 'imagem.png',
        contentType: 'image/png',
      });

    expect(response.status).toBe(415);
    expect(uploadImage).not.toHaveBeenCalled();
  });

  it('deve rejeitar arquivos maiores que 3 MB', async () => {
    const largeFile = Buffer.alloc(3 * 1024 * 1024 + 1);

    const response = await request(app)
      .post(`/api/v1/events/${eventId}/image`)
      .set('Authorization', authHeader(admin))
      .attach('image', largeFile, {
        filename: 'imagem.png',
        contentType: 'image/png',
      });

    expect(response.status).toBe(413);
    expect(uploadImage).not.toHaveBeenCalled();
  });

  it('deve tratar falhas no serviço de armazenamento', async () => {
    uploadImage.mockRejectedValue(new AppError('Não foi possível armazenar a imagem', 502));

    const response = await request(app)
      .post(`/api/v1/events/${eventId}/image`)
      .set('Authorization', authHeader(admin))
      .attach('image', validImage, 'evento.png');

    expect(response.status).toBe(502);
    expect(updateEventImage).not.toHaveBeenCalled();
  });

  it('deve permitir substituir uma imagem existente', async () => {
    findEventById.mockResolvedValue({
      ...event,
      imageUrl: 'https://cdn.example.com/old-image/',
    });

    const response = await request(app)
      .post(`/api/v1/events/${eventId}/image`)
      .set('Authorization', authHeader(admin))
      .attach('image', validImage, 'evento.png');

    expect(response.status).toBe(200);
    expect(response.body.imageUrl).toBe(imageUrl);
  });
});

describe('Remoção de imagens', () => {
  it('deve remover a associação da imagem com o evento', async () => {
    updateEventImage.mockResolvedValue({
      ...event,
      imageUrl: null,
    });

    const response = await request(app)
      .delete(`/api/v1/events/${eventId}/image`)
      .set('Authorization', authHeader(organizer));

    expect(response.status).toBe(200);
    expect(response.body.imageUrl).toBeNull();

    expect(updateEventImage).toHaveBeenCalledWith(eventId, null);
  });

  it('deve impedir remoção por outro organizador', async () => {
    const response = await request(app)
      .delete(`/api/v1/events/${eventId}/image`)
      .set('Authorization', authHeader(anotherOrganizer));

    expect(response.status).toBe(403);
    expect(updateEventImage).not.toHaveBeenCalled();
  });

  it('deve impedir remoção sem autenticação', async () => {
    const response = await request(app).delete(`/api/v1/events/${eventId}/image`);

    expect(response.status).toBe(401);
  });
});
