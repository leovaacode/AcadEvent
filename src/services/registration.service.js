import { AppError } from '../errors/app.error.js';

import { findEventById, runEventTransaction } from '../repositories/event.repository.js';

import {
  findRegistrationByUserAndEvent,
  findRegistrationById,
  createRegistration,
  updateRegistration,
  findRegistrationsByUser,
  findParticipantsByEvent,
} from '../repositories/registration.repository.js';

export async function registerForEvent(eventId, userId) {
  return runEventTransaction(async (db) => {
    const event = await findEventById(eventId, db);

    if (!event) {
      throw new AppError('Evento não encontrado', 404);
    }

    if (event.startDate <= new Date()) {
      throw new AppError('As inscrições para este evento estão encerradas', 409);
    }

    const existingRegistration = await findRegistrationByUserAndEvent(userId, eventId, db);

    if (existingRegistration?.status === 'CONFIRMED') {
      throw new AppError('Você já está inscrito neste evento', 409);
    }

    const confirmedRegistrations = event._count.registrations;

    if (confirmedRegistrations >= event.capacity) {
      throw new AppError('Não existem vagas disponíveis para este evento', 409);
    }

    if (existingRegistration) {
      return updateRegistration(
        existingRegistration.id,
        {
          status: 'CONFIRMED',
          attended: false,
        },
        db,
      );
    }

    return createRegistration(
      {
        userId,
        eventId,
        status: 'CONFIRMED',
      },
      db,
    );
  });
}

export async function listMyRegistrations(userId) {
  return findRegistrationsByUser(userId);
}

export async function cancelRegistration(id, userId) {
  return runEventTransaction(async (db) => {
    const registration = await findRegistrationById(id, db);

    if (!registration) {
      throw new AppError('Inscrição não encontrada', 404);
    }

    if (registration.userId !== userId) {
      throw new AppError('Você não possui permissão para cancelar esta inscrição', 403);
    }

    if (registration.status === 'CANCELED') {
      throw new AppError('Esta inscrição já está cancelada', 409);
    }

    if (registration.event.startDate <= new Date()) {
      throw new AppError('Não é possível cancelar a inscrição após o início do evento', 409);
    }

    if (registration.attended || registration.certificate) {
      throw new AppError(
        'Não é possível cancelar uma inscrição com presença ou certificado registrado',
        409,
      );
    }

    return updateRegistration(
      id,
      {
        status: 'CANCELED',
      },
      db,
    );
  });
}

export async function listEventParticipants(eventId, user) {
  const event = await findEventById(eventId);

  if (!event) {
    throw new AppError('Evento não encontrado', 404);
  }

  if (user.role !== 'ADMIN' && event.organizerId !== user.id) {
    throw new AppError(
      'Você não possui permissão para consultar os participantes deste evento',
      403,
    );
  }

  const participants = await findParticipantsByEvent(eventId);

  const confirmedRegistrations = participants.filter(
    (participant) => participant.status === 'CONFIRMED',
  ).length;

  return {
    eventId: event.id,
    eventTitle: event.title,
    capacity: event.capacity,

    confirmedRegistrations,

    availableSpots: Math.max(0, event.capacity - confirmedRegistrations),

    participants,
  };
}

export async function updateAttendance(id, attended, user) {
  return runEventTransaction(async (db) => {
    const registration = await findRegistrationById(id, db);

    if (!registration) {
      throw new AppError('Inscrição não encontrada', 404);
    }

    const event = await findEventById(registration.eventId, db);

    if (!event) {
      throw new AppError('Evento não encontrado', 404);
    }

    if (user.role !== 'ADMIN' && event.organizerId !== user.id) {
      throw new AppError('Você não possui permissão para registrar presença neste evento', 403);
    }

    if (registration.status !== 'CONFIRMED') {
      throw new AppError('Não é possível registrar presença em uma inscrição cancelada', 409);
    }

    if (event.startDate > new Date()) {
      throw new AppError('Não é possível registrar presença antes do início do evento', 409);
    }

    if (registration.certificate && !attended) {
      throw new AppError('Não é possível remover a presença após a emissão do certificado', 409);
    }

    return updateRegistration(id, { attended }, db);
  });
}
