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

vi.mock('../src/repositories/certificate.repository.js', () => ({
  createCertificate: vi.fn(),
  findCertificatesByUser: vi.fn(),
  findCertificateByCode: vi.fn(),
}));

import app from '../src/app.js';

import { findUserById } from '../src/repositories/user.repository.js';

import { findEventById, runEventTransaction } from '../src/repositories/event.repository.js';

import {
  findRegistrationById,
  updateRegistration,
} from '../src/repositories/registration.repository.js';

import {
  createCertificate,
  findCertificatesByUser,
  findCertificateByCode,
} from '../src/repositories/certificate.repository.js';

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

const registrationId = '550e8400-e29b-41d4-a716-446655440010';

const eventId = '550e8400-e29b-41d4-a716-446655440020';

const certificateId = '550e8400-e29b-41d4-a716-446655440030';

const certificateCode = '550e8400-e29b-41d4-a716-446655440040';

let event;
let registration;
let certificate;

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
    title: 'Minicurso de Desenvolvimento Web',
    location: 'Laboratório de Informática',
    organizerId: organizer.id,
    startDate: new Date(Date.now() - 86400000),
    endDate: new Date(Date.now() - 72000000),
    workload: 4,
  };

  registration = {
    id: registrationId,
    userId: participant.id,
    eventId,
    status: 'CONFIRMED',
    attended: true,
    certificate: null,
    event,
  };

  certificate = {
    id: certificateId,
    code: certificateCode,
    issuedAt: new Date(),

    registration: {
      id: registrationId,
      user: participant,
      event,
    },
  };

  findEventById.mockResolvedValue(event);

  findRegistrationById.mockResolvedValue(registration);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('Registro de presença', () => {
  it('deve permitir o registro de presença pelo organizador responsável', async () => {
    updateRegistration.mockResolvedValue(registration);

    const response = await request(app)
      .patch(`/api/v1/registrations/${registrationId}/attendance`)
      .set('Authorization', authHeader(organizer))
      .send({ attended: true });

    expect(response.status).toBe(200);
    expect(response.body.attended).toBe(true);

    expect(updateRegistration).toHaveBeenCalledWith(
      registrationId,
      { attended: true },
      expect.any(Object),
    );
  });

  it('deve impedir que um participante registre presença', async () => {
    const response = await request(app)
      .patch(`/api/v1/registrations/${registrationId}/attendance`)
      .set('Authorization', authHeader(participant))
      .send({ attended: true });

    expect(response.status).toBe(403);
    expect(updateRegistration).not.toHaveBeenCalled();
  });

  it('deve impedir o registro por outro organizador', async () => {
    const response = await request(app)
      .patch(`/api/v1/registrations/${registrationId}/attendance`)
      .set('Authorization', authHeader(anotherOrganizer))
      .send({ attended: true });

    expect(response.status).toBe(403);
    expect(updateRegistration).not.toHaveBeenCalled();
  });

  it('deve impedir presença em eventos que ainda não começaram', async () => {
    findEventById.mockResolvedValue({
      ...event,
      startDate: new Date(Date.now() + 86400000),
    });

    const response = await request(app)
      .patch(`/api/v1/registrations/${registrationId}/attendance`)
      .set('Authorization', authHeader(admin))
      .send({ attended: true });

    expect(response.status).toBe(409);
  });

  it('deve impedir presença em inscrições canceladas', async () => {
    findRegistrationById.mockResolvedValue({
      ...registration,
      status: 'CANCELED',
    });

    const response = await request(app)
      .patch(`/api/v1/registrations/${registrationId}/attendance`)
      .set('Authorization', authHeader(admin))
      .send({ attended: true });

    expect(response.status).toBe(409);
  });

  it('deve rejeitar valores inválidos de presença', async () => {
    const response = await request(app)
      .patch(`/api/v1/registrations/${registrationId}/attendance`)
      .set('Authorization', authHeader(admin))
      .send({ attended: 'sim' });

    expect(response.status).toBe(400);
  });

  it('deve impedir a remoção de presença após emissão do certificado', async () => {
    findRegistrationById.mockResolvedValue({
      ...registration,
      certificate: {
        id: certificateId,
      },
    });

    const response = await request(app)
      .patch(`/api/v1/registrations/${registrationId}/attendance`)
      .set('Authorization', authHeader(admin))
      .send({ attended: false });

    expect(response.status).toBe(409);
    expect(updateRegistration).not.toHaveBeenCalled();
  });
});

describe('Emissão de certificados', () => {
  it('deve emitir um certificado válido', async () => {
    createCertificate.mockResolvedValue(certificate);

    const response = await request(app)
      .post(`/api/v1/registrations/${registrationId}/certificate`)
      .set('Authorization', authHeader(organizer));

    expect(response.status).toBe(201);
    expect(response.body.code).toBe(certificateCode);
    expect(response.body.event.workload).toBe(4);

    expect(createCertificate).toHaveBeenCalledWith(registrationId, expect.any(Object));
  });

  it('deve impedir emissão sem presença confirmada', async () => {
    findRegistrationById.mockResolvedValue({
      ...registration,
      attended: false,
    });

    const response = await request(app)
      .post(`/api/v1/registrations/${registrationId}/certificate`)
      .set('Authorization', authHeader(admin));

    expect(response.status).toBe(409);
    expect(createCertificate).not.toHaveBeenCalled();
  });

  it('deve impedir emissão antes do encerramento do evento', async () => {
    findEventById.mockResolvedValue({
      ...event,
      endDate: new Date(Date.now() + 3600000),
    });

    const response = await request(app)
      .post(`/api/v1/registrations/${registrationId}/certificate`)
      .set('Authorization', authHeader(admin));

    expect(response.status).toBe(409);
    expect(createCertificate).not.toHaveBeenCalled();
  });

  it('deve impedir emissão duplicada', async () => {
    findRegistrationById.mockResolvedValue({
      ...registration,
      certificate: {
        id: certificateId,
      },
    });

    const response = await request(app)
      .post(`/api/v1/registrations/${registrationId}/certificate`)
      .set('Authorization', authHeader(admin));

    expect(response.status).toBe(409);
    expect(createCertificate).not.toHaveBeenCalled();
  });

  it('deve impedir emissão por participantes', async () => {
    const response = await request(app)
      .post(`/api/v1/registrations/${registrationId}/certificate`)
      .set('Authorization', authHeader(participant));

    expect(response.status).toBe(403);
  });

  it('deve impedir emissão por outro organizador', async () => {
    const response = await request(app)
      .post(`/api/v1/registrations/${registrationId}/certificate`)
      .set('Authorization', authHeader(anotherOrganizer));

    expect(response.status).toBe(403);
  });

  it('deve retornar 404 para uma inscrição inexistente', async () => {
    findRegistrationById.mockResolvedValue(null);

    const response = await request(app)
      .post(`/api/v1/registrations/${registrationId}/certificate`)
      .set('Authorization', authHeader(admin));

    expect(response.status).toBe(404);
  });

  it('deve impedir emissão para inscrições canceladas', async () => {
    findRegistrationById.mockResolvedValue({
      ...registration,
      status: 'CANCELED',
    });

    const response = await request(app)
      .post(`/api/v1/registrations/${registrationId}/certificate`)
      .set('Authorization', authHeader(admin));

    expect(response.status).toBe(409);
    expect(createCertificate).not.toHaveBeenCalled();
  });
});

describe('Consulta e validação de certificados', () => {
  it('deve listar os certificados do usuário autenticado', async () => {
    findCertificatesByUser.mockResolvedValue([certificate]);

    const response = await request(app)
      .get('/api/v1/certificates/me')
      .set('Authorization', authHeader(participant));

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);

    expect(findCertificatesByUser).toHaveBeenCalledWith(participant.id);
  });

  it('deve impedir consulta pessoal sem autenticação', async () => {
    const response = await request(app).get('/api/v1/certificates/me');

    expect(response.status).toBe(401);
  });

  it('deve permitir a validação pública de um certificado', async () => {
    findCertificateByCode.mockResolvedValue(certificate);

    const response = await request(app).get(`/api/v1/certificates/validate/${certificateCode}`);

    expect(response.status).toBe(200);
    expect(response.body.valid).toBe(true);
    expect(response.body.participant.name).toBe(participant.name);

    expect(response.body.participant).not.toHaveProperty('email');
    expect(response.body.participant).not.toHaveProperty('id');
  });

  it('deve retornar 404 para certificado inexistente', async () => {
    findCertificateByCode.mockResolvedValue(null);

    const response = await request(app).get(`/api/v1/certificates/validate/${certificateCode}`);

    expect(response.status).toBe(404);
  });

  it('deve rejeitar códigos inválidos', async () => {
    const response = await request(app).get('/api/v1/certificates/validate/codigo-invalido');

    expect(response.status).toBe(400);
  });
});
