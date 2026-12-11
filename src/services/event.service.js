import { AppError } from '../errors/app.error.js';

import {
  createEvent as insertEvent,
  findEventById,
  findAllEvents,
  updateEvent as persistEvent,
  deleteEvent as removeEvent,
  countEventRegistrations,
  runEventTransaction,
} from '../repositories/event.repository.js';

function formatEvent(event) {
  const { _count, ...data } = event;

  const confirmedRegistrations = _count.registrations;

  return {
    ...data,
    confirmedRegistrations,
    availableSpots: data.capacity - confirmedRegistrations,
  };
}

function ensureEventExists(event) {
  if (!event) {
    throw new AppError('Evento não encontrado', 404);
  }
}

function ensureEventPermission(event, user) {
  if (user.role !== 'ADMIN' && event.organizerId !== user.id) {
    throw new AppError('Você não possui permissão para gerenciar este evento', 403);
  }
}

export async function createEvent(data, user) {
  if (data.startDate <= new Date()) {
    throw new AppError('A data de início deve ser futura', 400);
  }

  const event = await insertEvent({
    ...data,
    organizerId: user.id,
  });

  return formatEvent(event);
}

export async function listEvents(filters) {
  const { page, limit, search, status } = filters;

  const where = {};
  const now = new Date();

  if (search) {
    where.title = {
      contains: search,
      mode: 'insensitive',
    };
  }

  if (status === 'upcoming') {
    where.startDate = {
      gt: now,
    };
  }

  if (status === 'ongoing') {
    where.startDate = {
      lte: now,
    };

    where.endDate = {
      gt: now,
    };
  }

  if (status === 'finished') {
    where.endDate = {
      lte: now,
    };
  }

  const [events, total] = await findAllEvents({
    where,
    skip: (page - 1) * limit,
    take: limit,
  });

  return {
    data: events.map(formatEvent),

    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getEvent(id) {
  const event = await findEventById(id);

  ensureEventExists(event);

  return formatEvent(event);
}

export async function updateEvent(id, data, user) {
  return runEventTransaction(async (db) => {
    const event = await findEventById(id, db);

    ensureEventExists(event);
    ensureEventPermission(event, user);

    if (event.startDate <= new Date()) {
      throw new AppError('Não é possível alterar um evento que já começou', 409);
    }

    if (data.startDate <= new Date()) {
      throw new AppError('A data de início deve ser futura', 400);
    }

    if (data.capacity < event._count.registrations) {
      throw new AppError('A capacidade não pode ser inferior ao número de inscritos', 409);
    }

    const updatedEvent = await persistEvent(id, data, db);

    return formatEvent(updatedEvent);
  });
}

export async function deleteEvent(id, user) {
  return runEventTransaction(async (db) => {
    const event = await findEventById(id, db);

    ensureEventExists(event);
    ensureEventPermission(event, user);

    const registrations = await countEventRegistrations(id, db);

    if (registrations > 0) {
      throw new AppError('Não é possível excluir um evento com histórico de inscrições', 409);
    }

    await removeEvent(id, db);
  });
}
