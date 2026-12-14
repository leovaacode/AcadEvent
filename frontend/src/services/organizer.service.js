import api from './api';

export async function getOrganizerEvents(organizerId) {
  const events = [];

  let page = 1;
  let totalPages;

  do {
    const response = await api.get('/events', {
      params: {
        page,
        limit: 100,
      },
    });

    events.push(...response.data.data);

    totalPages = response.data.pagination.totalPages;
    page += 1;
  } while (page <= totalPages);

  return events.filter(
    (event) =>
      event.organizerId === organizerId ||
      event.organizer?.id === organizerId,
  );
}

export async function createEvent(data) {
  const response = await api.post('/events', data);

  return response.data;
}

export async function updateEvent({ eventId, data }) {
  const response = await api.put(
    `/events/${eventId}`,
    data,
  );

  return response.data;
}

export async function deleteEvent(eventId) {
  const response = await api.delete(`/events/${eventId}`);

  return response.data;
}

export async function uploadEventImage({ eventId, file }) {
  const formData = new FormData();

  formData.append('image', file);

  const response = await api.post(
    `/events/${eventId}/image`,
    formData,
  );

  return response.data;
}

export async function removeEventImage(eventId) {
  const response = await api.delete(
    `/events/${eventId}/image`,
  );

  return response.data;
}

export async function getEventParticipants(eventId) {
  const response = await api.get(
    `/events/${eventId}/participants`,
  );

  return response.data;
}

export async function updateAttendance({
  registrationId,
  attended,
}) {
  const response = await api.patch(
    `/registrations/${registrationId}/attendance`,
    { attended },
  );

  return response.data;
}

export async function issueCertificate(registrationId) {
  const response = await api.post(
    `/registrations/${registrationId}/certificate`,
  );

  return response.data;
}