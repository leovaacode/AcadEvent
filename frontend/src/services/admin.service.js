import api from './api';

export async function getUsers() {
  const users = [];

  let page = 1;
  let totalPages;

  do {
    const response = await api.get('/users', {
      params: {
        page,
        limit: 100,
      },
    });

    const result = response.data;

    if (Array.isArray(result)) {
      return result;
    }

    users.push(...result.data);

    totalPages = result.pagination?.totalPages ?? 1;

    page += 1;
  } while (page <= totalPages);

  return users;
}

export async function updateUserRole({ userId, role }) {
  const response = await api.patch(
    `/users/${userId}/role`,
    { role },
  );

  return response.data;
}

export async function getAllEvents() {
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

  return events;
}