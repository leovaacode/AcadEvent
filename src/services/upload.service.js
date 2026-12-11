import { fileTypeFromBuffer } from 'file-type';
import { randomUUID } from 'node:crypto';

import { AppError } from '../errors/app.error.js';

import { findEventById, updateEventImage } from '../repositories/event.repository.js';

import { uploadImage } from '../config/uploadcare.js';

const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];

async function ensureEventPermission(eventId, user) {
  const event = await findEventById(eventId);

  if (!event) {
    throw new AppError('Evento não encontrado', 404);
  }

  if (user.role !== 'ADMIN' && event.organizerId !== user.id) {
    throw new AppError('Você não possui permissão para gerenciar a imagem deste evento', 403);
  }

  return event;
}

function formatEvent(event) {
  const { _count, ...data } = event;

  return {
    ...data,
    confirmedRegistrations: _count.registrations,
    availableSpots: data.capacity - _count.registrations,
  };
}

export async function uploadEventImage(eventId, file, user) {
  await ensureEventPermission(eventId, user);

  if (!file || !file.buffer || file.size === 0) {
    throw new AppError('Nenhuma imagem foi enviada', 400);
  }

  let detectedType;

  try {
    detectedType = await fileTypeFromBuffer(file.buffer);
  } catch {
    throw new AppError('O arquivo enviado não é uma imagem válida', 415);
  }

  if (
    !detectedType ||
    !allowedMimeTypes.includes(detectedType.mime) ||
    detectedType.mime !== file.mimetype
  ) {
    throw new AppError('O arquivo enviado não é uma imagem válida', 415);
  }

  const filename = `${randomUUID()}.${detectedType.ext}`;

  const uploadedImage = await uploadImage(file.buffer, detectedType.mime, filename);

  const event = await updateEventImage(eventId, uploadedImage.url);

  return formatEvent(event);
}

export async function removeEventImage(eventId, user) {
  await ensureEventPermission(eventId, user);

  const event = await updateEventImage(eventId, null);

  return formatEvent(event);
}
