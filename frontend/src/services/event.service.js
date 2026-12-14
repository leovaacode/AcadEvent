import api from './api';

export async function getEvents({
  page = 1,
  limit = 12,
  search = '',
  status = '',
} = {}) {
  const params = {
    page,
    limit,
  };

  if (search.trim()) {
    params.search = search.trim();
  }

  if (status) {
    params.status = status;
  }

  const response = await api.get('/events', { params });

  return response.data;
}

export async function getEventById(id) {
  const response = await api.get(`/events/${id}`);

  return response.data;
}