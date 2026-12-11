import {
  registerForEvent,
  listMyRegistrations,
  cancelRegistration,
  listEventParticipants,
  updateAttendance,
} from '../services/registration.service.js';

export async function registerForEventController(req, res) {
  const { id } = req.validated.params;

  const registration = await registerForEvent(id, req.user.id);

  return res.status(201).json(registration);
}

export async function myRegistrationsController(req, res) {
  const registrations = await listMyRegistrations(req.user.id);

  return res.status(200).json(registrations);
}

export async function cancelRegistrationController(req, res) {
  const { id } = req.validated.params;

  const registration = await cancelRegistration(id, req.user.id);

  return res.status(200).json(registration);
}

export async function participantsController(req, res) {
  const { id } = req.validated.params;

  const participants = await listEventParticipants(id, req.user);

  return res.status(200).json(participants);
}

export async function attendanceController(req, res) {
  const { id } = req.validated.params;
  const { attended } = req.validated.body;

  const registration = await updateAttendance(id, attended, req.user);

  return res.status(200).json(registration);
}
