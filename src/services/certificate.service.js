import { AppError } from '../errors/app.error.js';

import { findEventById, runEventTransaction } from '../repositories/event.repository.js';

import { findRegistrationById } from '../repositories/registration.repository.js';

import {
  createCertificate,
  findCertificatesByUser,
  findCertificateByCode,
} from '../repositories/certificate.repository.js';

function formatCertificate(certificate) {
  const { registration } = certificate;

  return {
    id: certificate.id,
    code: certificate.code,
    issuedAt: certificate.issuedAt,

    participant: {
      id: registration.user.id,
      name: registration.user.name,
    },

    event: {
      id: registration.event.id,
      title: registration.event.title,
      location: registration.event.location,
      startDate: registration.event.startDate,
      endDate: registration.event.endDate,
      workload: registration.event.workload,
    },
  };
}

export async function issueCertificate(registrationId, user) {
  return runEventTransaction(async (db) => {
    const registration = await findRegistrationById(registrationId, db);

    if (!registration) {
      throw new AppError('Inscrição não encontrada', 404);
    }

    const event = await findEventById(registration.eventId, db);

    if (!event) {
      throw new AppError('Evento não encontrado', 404);
    }

    if (user.role !== 'ADMIN' && event.organizerId !== user.id) {
      throw new AppError('Você não possui permissão para emitir certificados deste evento', 403);
    }

    if (registration.status !== 'CONFIRMED') {
      throw new AppError('A inscrição precisa estar confirmada', 409);
    }

    if (event.endDate > new Date()) {
      throw new AppError(
        'O certificado somente poderá ser emitido após o encerramento do evento',
        409,
      );
    }

    if (!registration.attended) {
      throw new AppError('O participante não possui presença confirmada', 409);
    }

    if (registration.certificate) {
      throw new AppError('Já existe um certificado para esta inscrição', 409);
    }

    const certificate = await createCertificate(registrationId, db);

    return formatCertificate(certificate);
  });
}

export async function listMyCertificates(userId) {
  const certificates = await findCertificatesByUser(userId);

  return certificates.map(formatCertificate);
}

export async function validateCertificate(code) {
  const certificate = await findCertificateByCode(code);

  if (!certificate) {
    throw new AppError('Certificado não encontrado', 404);
  }

  const data = formatCertificate(certificate);

  return {
    valid: true,
    code: data.code,
    issuedAt: data.issuedAt,

    participant: {
      name: data.participant.name,
    },

    event: data.event,
  };
}
