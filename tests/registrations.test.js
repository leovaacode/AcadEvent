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

vi.mock('../src/repositories/registration.repository.js', () => ({
  findRegistrationByUserAndEvent: vi.fn(),
  findRegistrationById: vi.fn(),
  createRegistration: vi.fn(),
  updateRegistration: vi.fn(),
  findRegistrationsByUser: vi.fn(),
  findParticipantsByEvent: vi.fn(),
}));

import app from '../src/app.js';

import { findUserById } from '../src/repositories/user.repository.js';

import { findEventById, runEventTransaction } from '../src/repositories/event.repository.js';

import {
  findRegistrationByUserAndEvent,
  findRegistrationById,
  createRegistration,
  updateRegistration,
  findRegistrationsByUser,
  findParticipantsByEvent,
} from '../src/repositories/registration.repository.js';

import { generateToken } from '../src/utils/token.js';

const participant = {
  id: '550e8400-e29b-41d4-a716-446655440001',
  name: 'Participante',
  role: 'PARTICIPANT',
};

const organizer = {
  id: '550e8400-e29b-41d4-a716-446655440002',
  name: 'Organizador',
  role: 'ORGANIZER',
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

const registrationId = '550e8400-e29b-41d4-a716-446655440020';

let event;
let registration;

function authHeader(user) {
  findUserById.mockResolvedValue(user);

  return `Bearer ${generateToken(user)}`;
}

beforeEach(() => {
  vi.resetAllMocks();

  vi.stubEnv('JWT_SECRET', 'chave-exclusiva-de-testes-automatizados-acadevent');

  runEventTransaction.mockImplementation(async (operation) => operation({}));

  event = {
    id: eventId,
    title: 'Minicurso de Tecnologia',
    organizerId: organizer.id,
    capacity: 10,

    startDate: new Date(Date.now() + 86400000),

    endDate: new Date(Date.now() + 100800000),

    _count: {
      registrations: 5,
    },
  };

  registration = {
    id: registrationId,
    userId: participant.id,
    eventId,
    status: 'CONFIRMED',
    attended: false,
    certificate: null,
    event,
  };
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('Inscrições em eventos', () => {
  it('deve permitir uma inscrição válida', async () => {
    findEventById.mockResolvedValue(event);

    findRegistrationByUserAndEvent.mockResolvedValue(null);

    createRegistration.mockResolvedValue(registration);

    const response = await request(app)
      .post(`/api/v1/events/${eventId}/register`)
      .set('Authorization', authHeader(participant));

    expect(response.status).toBe(201);
    expect(response.body.status).toBe('CONFIRMED');

    expect(createRegistration).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: participant.id,
        eventId,
      }),
      expect.any(Object),
    );
  });

  it('deve impedir inscrições sem autenticação', async () => {
    const response = await request(app).post(`/api/v1/events/${eventId}/register`);

    expect(response.status).toBe(401);
  });

  it('deve retornar 404 para um evento inexistente', async () => {
    findEventById.mockResolvedValue(null);

    const response = await request(app)
      .post(`/api/v1/events/${eventId}/register`)
      .set('Authorization', authHeader(participant));

    expect(response.status).toBe(404);
  });

  it('deve impedir inscrições duplicadas', async () => {
    findEventById.mockResolvedValue(event);

    findRegistrationByUserAndEvent.mockResolvedValue(registration);

    const response = await request(app)
      .post(`/api/v1/events/${eventId}/register`)
      .set('Authorization', authHeader(participant));

    expect(response.status).toBe(409);

    expect(createRegistration).not.toHaveBeenCalled();
  });

  it('deve impedir inscrições quando as vagas acabarem', async () => {
    findEventById.mockResolvedValue({
      ...event,

      _count: {
        registrations: 10,
      },
    });

    findRegistrationByUserAndEvent.mockResolvedValue(null);

    const response = await request(app)
      .post(`/api/v1/events/${eventId}/register`)
      .set('Authorization', authHeader(participant));

    expect(response.status).toBe(409);
    expect(createRegistration).not.toHaveBeenCalled();
  });

  it('deve impedir inscrições em eventos iniciados', async () => {
    findEventById.mockResolvedValue({
      ...event,

      startDate: new Date(Date.now() - 3600000),
    });

    const response = await request(app)
      .post(`/api/v1/events/${eventId}/register`)
      .set('Authorization', authHeader(participant));

    expect(response.status).toBe(409);
  });

  it('deve reativar uma inscrição cancelada', async () => {
    findEventById.mockResolvedValue(event);

    findRegistrationByUserAndEvent.mockResolvedValue({
      ...registration,
      status: 'CANCELED',
    });

    updateRegistration.mockResolvedValue(registration);

    const response = await request(app)
      .post(`/api/v1/events/${eventId}/register`)
      .set('Authorization', authHeader(participant));

    expect(response.status).toBe(201);

    expect(updateRegistration).toHaveBeenCalledWith(
      registrationId,
      {
        status: 'CONFIRMED',
        attended: false,
      },
      expect.any(Object),
    );

    expect(createRegistration).not.toHaveBeenCalled();
  });
});

describe('Consulta de inscrições', () => {
  it('deve listar as inscrições do usuário autenticado', async () => {
    findRegistrationsByUser.mockResolvedValue([registration]);

    const response = await request(app)
      .get('/api/v1/registrations/me')
      .set('Authorization', authHeader(participant));

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);

    expect(findRegistrationsByUser).toHaveBeenCalledWith(participant.id);
  });
});

describe('Cancelamento de inscrições', () => {
  it('deve permitir o cancelamento da própria inscrição', async () => {
    findRegistrationById.mockResolvedValue(registration);

    updateRegistration.mockResolvedValue({
      ...registration,
      status: 'CANCELED',
    });

    const response = await request(app)
      .delete(`/api/v1/registrations/${registrationId}`)
      .set('Authorization', authHeader(participant));

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('CANCELED');
  });

  it('deve retornar 404 para uma inscrição inexistente', async () => {
    findRegistrationById.mockResolvedValue(null);

    const response = await request(app)
      .delete(`/api/v1/registrations/${registrationId}`)
      .set('Authorization', authHeader(participant));

    expect(response.status).toBe(404);
  });

  it('deve impedir cancelamento de inscrição de outro usuário', async () => {
    findRegistrationById.mockResolvedValue(registration);

    const response = await request(app)
      .delete(`/api/v1/registrations/${registrationId}`)
      .set('Authorization', authHeader(organizer));

    expect(response.status).toBe(403);
    expect(updateRegistration).not.toHaveBeenCalled();
  });

  it('deve impedir cancelamento repetido', async () => {
    findRegistrationById.mockResolvedValue({
      ...registration,
      status: 'CANCELED',
    });

    const response = await request(app)
      .delete(`/api/v1/registrations/${registrationId}`)
      .set('Authorization', authHeader(participant));

    expect(response.status).toBe(409);
  });

  it('deve impedir cancelamento após o início do evento', async () => {
    findRegistrationById.mockResolvedValue({
      ...registration,

      event: {
        ...event,

        startDate: new Date(Date.now() - 3600000),
      },
    });

    const response = await request(app)
      .delete(`/api/v1/registrations/${registrationId}`)
      .set('Authorization', authHeader(participant));

    expect(response.status).toBe(409);
  });
});

describe('Listagem de participantes', () => {
  it('deve permitir a consulta pelo organizador responsável', async () => {
    findEventById.mockResolvedValue(event);

    findParticipantsByEvent.mockResolvedValue([
      {
        id: registrationId,
        status: 'CONFIRMED',
        attended: false,
        user: participant,
      },
    ]);

    const response = await request(app)
      .get(`/api/v1/events/${eventId}/participants`)
      .set('Authorization', authHeader(organizer));

    expect(response.status).toBe(200);
    expect(response.body.participants).toHaveLength(1);
  });

  it('deve permitir a consulta pelo administrador', async () => {
    findEventById.mockResolvedValue(event);

    findParticipantsByEvent.mockResolvedValue([]);

    const response = await request(app)
      .get(`/api/v1/events/${eventId}/participants`)
      .set('Authorization', authHeader(admin));

    expect(response.status).toBe(200);
  });

  it('deve impedir participantes de listar inscritos', async () => {
    const response = await request(app)
      .get(`/api/v1/events/${eventId}/participants`)
      .set('Authorization', authHeader(participant));

    expect(response.status).toBe(403);
  });

  it('deve impedir consultas por outro organizador', async () => {
    findEventById.mockResolvedValue(event);

    const response = await request(app)
      .get(`/api/v1/events/${eventId}/participants`)
      .set('Authorization', authHeader(anotherOrganizer));

    expect(response.status).toBe(403);

    expect(findParticipantsByEvent).not.toHaveBeenCalled();
  });
});
