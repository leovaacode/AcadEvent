import {
  createEvent,
  listEvents,
  getEvent,
  updateEvent,
  deleteEvent,
} from '../services/event.service.js';

export async function createEventController(req, res) {
  const event = await createEvent(req.validated.body, req.user);

  return res.status(201).json(event);
}

export async function listEventsController(req, res) {
  const result = await listEvents(req.validated.query);

  return res.status(200).json(result);
}

export async function getEventController(req, res) {
  const { id } = req.validated.params;

  const event = await getEvent(id);

  return res.status(200).json(event);
}

export async function updateEventController(req, res) {
  const { id } = req.validated.params;

  const event = await updateEvent(id, req.validated.body, req.user);

  return res.status(200).json(event);
}

export async function deleteEventController(req, res) {
  const { id } = req.validated.params;

  await deleteEvent(id, req.user);

  return res.status(204).send();
}
