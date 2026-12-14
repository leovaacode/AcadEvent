import api from './api';

export async function registerForEvent(eventId) {
  const response = await api.post(`/events/${eventId}/register`);

  return response.data;
}

export async function getMyRegistrations() {
  const response = await api.get('/registrations/me');

  return response.data;
}

export async function cancelRegistration(registrationId) {
  const response = await api.delete(
    `/registrations/${registrationId}`,
  );

  return response.data;
}