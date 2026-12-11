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

import app from '../src/app.js';

import { findUserById } from '../src/repositories/user.repository.js';

import {
  createEvent,
  findEventById,
  findAllEvents,
  updateEvent,
  deleteEvent,
  countEventRegistrations,
  runEventTransaction,
} from '../src/repositories/event.repository.js';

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

const admin = {
  id: '550e8400-e29b-41d4-a716-446655440003',
  name: 'Administrador',
  role: 'ADMIN',
};

const anotherOrganizer = {
  id: '550e8400-e29b-41d4-a716-446655440004',
  name: 'Outro organizador',
  role: 'ORGANIZER',
};

const eventId = '550e8400-e29b-41d4-a716-446655440010';

let validEvent;
let storedEvent;

function authHeader(user) {
  findUserById.mockResolvedValue(user);

  return `Bearer ${generateToken(user)}`;
}

beforeEach(() => {
  vi.resetAllMocks();

  vi.stubEnv('JWT_SECRET', 'chave-exclusiva-de-testes-automatizados-acadevent');

  runEventTransaction.mockImplementation(async (operation) => operation({}));

  validEvent = {
    title: 'Semana Acadêmica',
    description: 'Evento acadêmico de tecnologia',
    location: 'IFNMG - Salinas',
    startDate: new Date(Date.now() + 86400000).toISOString(),

    endDate: new Date(Date.now() + 100800000).toISOString(),

    capacity: 50,
    workload: 4,
  };

  storedEvent = {
    ...validEvent,
    id: eventId,
    startDate: new Date(validEvent.startDate),
    endDate: new Date(validEvent.endDate),
    organizerId: organizer.id,
    imageUrl: null,

    organizer: {
      id: organizer.id,
      name: organizer.name,
    },

    _count: {
      registrations: 10,
    },
  };
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('Cadastro de eventos', () => {
  it('deve permitir que um organizador crie um evento', async () => {
    createEvent.mockResolvedValue(storedEvent);

    const response = await request(app)
      .post('/api/v1/events')
      .set('Authorization', authHeader(organizer))
      .send(validEvent);

    expect(response.status).toBe(201);
    expect(response.body.title).toBe(validEvent.title);

    expect(createEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        organizerId: organizer.id,
      }),
    );
  });

  it('deve impedir a criação sem autenticação', async () => {
    const response = await request(app).post('/api/v1/events').send(validEvent);

    expect(response.status).toBe(401);
  });

  it('deve impedir participantes de criar eventos', async () => {
    const response = await request(app)
      .post('/api/v1/events')
      .set('Authorization', authHeader(participant))
      .send(validEvent);

    expect(response.status).toBe(403);
    expect(createEvent).not.toHaveBeenCalled();
  });

  it('deve rejeitar capacidade inválida', async () => {
    const response = await request(app)
      .post('/api/v1/events')
      .set('Authorization', authHeader(organizer))
      .send({
        ...validEvent,
        capacity: 0,
      });

    expect(response.status).toBe(400);
  });

  it('deve rejeitar datas inconsistentes', async () => {
    const response = await request(app)
      .post('/api/v1/events')
      .set('Authorization', authHeader(organizer))
      .send({
        ...validEvent,
        endDate: validEvent.startDate,
      });

    expect(response.status).toBe(400);
  });

  it('deve impedir a criação de eventos no passado', async () => {
    const response = await request(app)
      .post('/api/v1/events')
      .set('Authorization', authHeader(organizer))
      .send({
        ...validEvent,
        startDate: new Date(Date.now() - 86400000).toISOString(),
      });

    expect(response.status).toBe(400);
  });
});

describe('Consulta de eventos', () => {
  it('deve listar eventos publicamente', async () => {
    findAllEvents.mockResolvedValue([[storedEvent], 1]);

    const response = await request(app).get('/api/v1/events');

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.pagination.total).toBe(1);
  });

  it('deve calcular corretamente as vagas disponíveis', async () => {
    findEventById.mockResolvedValue(storedEvent);

    const response = await request(app).get(`/api/v1/events/${eventId}`);

    expect(response.status).toBe(200);
    expect(response.body.confirmedRegistrations).toBe(10);
    expect(response.body.availableSpots).toBe(40);
  });

  it('deve retornar 404 para um evento inexistente', async () => {
    findEventById.mockResolvedValue(null);

    const response = await request(app).get(`/api/v1/events/${eventId}`);

    expect(response.status).toBe(404);
  });

  it('deve rejeitar identificadores inválidos', async () => {
    const response = await request(app).get('/api/v1/events/id-invalido');

    expect(response.status).toBe(400);
  });

  it('deve aplicar pesquisa e paginação', async () => {
    findAllEvents.mockResolvedValue([[], 0]);

    const response = await request(app).get('/api/v1/events?search=Semana&page=2&limit=5');

    expect(response.status).toBe(200);

    expect(findAllEvents).toHaveBeenCalledWith({
      where: {
        title: {
          contains: 'Semana',
          mode: 'insensitive',
        },
      },
      skip: 5,
      take: 5,
    });
  });

  it('deve rejeitar limites de paginação inválidos', async () => {
    const response = await request(app).get('/api/v1/events?limit=200');

    expect(response.status).toBe(400);
  });
});

describe('Atualização de eventos', () => {
  it('deve permitir a atualização pelo organizador responsável', async () => {
    findEventById.mockResolvedValue(storedEvent);

    updateEvent.mockResolvedValue({
      ...storedEvent,
      capacity: 100,
    });

    const response = await request(app)
      .put(`/api/v1/events/${eventId}`)
      .set('Authorization', authHeader(organizer))
      .send({
        ...validEvent,
        capacity: 100,
      });

    expect(response.status).toBe(200);
    expect(response.body.capacity).toBe(100);
  });

  it('deve impedir alterações por outro organizador', async () => {
    findEventById.mockResolvedValue(storedEvent);

    const response = await request(app)
      .put(`/api/v1/events/${eventId}`)
      .set('Authorization', authHeader(anotherOrganizer))
      .send(validEvent);

    expect(response.status).toBe(403);
    expect(updateEvent).not.toHaveBeenCalled();
  });

  it('deve permitir alterações realizadas pelo administrador', async () => {
    findEventById.mockResolvedValue(storedEvent);

    updateEvent.mockResolvedValue(storedEvent);

    const response = await request(app)
      .put(`/api/v1/events/${eventId}`)
      .set('Authorization', authHeader(admin))
      .send(validEvent);

    expect(response.status).toBe(200);
  });

  it('deve impedir a redução de vagas abaixo do número de inscritos', async () => {
    findEventById.mockResolvedValue(storedEvent);

    const response = await request(app)
      .put(`/api/v1/events/${eventId}`)
      .set('Authorization', authHeader(organizer))
      .send({
        ...validEvent,
        capacity: 5,
      });

    expect(response.status).toBe(409);
    expect(updateEvent).not.toHaveBeenCalled();
  });
});

describe('Exclusão de eventos', () => {
  it('deve excluir eventos sem inscrições', async () => {
    findEventById.mockResolvedValue({
      ...storedEvent,
      _count: {
        registrations: 0,
      },
    });

    countEventRegistrations.mockResolvedValue(0);

    deleteEvent.mockResolvedValue(storedEvent);

    const response = await request(app)
      .delete(`/api/v1/events/${eventId}`)
      .set('Authorization', authHeader(organizer));

    expect(response.status).toBe(204);
    expect(deleteEvent).toHaveBeenCalled();
  });

  it('deve impedir a exclusão de eventos com inscrições', async () => {
    findEventById.mockResolvedValue(storedEvent);

    countEventRegistrations.mockResolvedValue(10);

    const response = await request(app)
      .delete(`/api/v1/events/${eventId}`)
      .set('Authorization', authHeader(organizer));

    expect(response.status).toBe(409);
    expect(deleteEvent).not.toHaveBeenCalled();
  });

  it('deve impedir exclusão por outro organizador', async () => {
    findEventById.mockResolvedValue(storedEvent);

    const response = await request(app)
      .delete(`/api/v1/events/${eventId}`)
      .set('Authorization', authHeader(anotherOrganizer));

    expect(response.status).toBe(403);
  });
});
