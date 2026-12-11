import 'dotenv/config';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

const baseUrl = `http://localhost:${process.env.PORT || 3000}/api/v1`;

async function api(path, method = 'GET', body, token) {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,

    body: body ? JSON.stringify(body) : undefined,
  });

  const data = response.status === 204 ? null : await response.json();

  return {
    status: response.status,
    data,
  };
}

async function main() {
  const admin = await api('/auth/login', 'POST', {
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  });

  assert.equal(admin.status, 200, 'Falha no login administrativo');

  const suffix = randomUUID();

  const users = [
    {
      name: 'Concorrência A',
      email: `concorrencia.a.${suffix}@example.com`,
      password: randomUUID(),
    },

    {
      name: 'Concorrência B',
      email: `concorrencia.b.${suffix}@example.com`,
      password: randomUUID(),
    },
  ];

  const tokens = [];

  for (const user of users) {
    const registration = await api('/auth/register', 'POST', user);

    assert.equal(registration.status, 201, 'Falha ao criar participante');

    const login = await api('/auth/login', 'POST', {
      email: user.email,
      password: user.password,
    });

    assert.equal(login.status, 200, 'Falha no login do participante');

    tokens.push(login.data.token);
  }

  const event = await api(
    '/events',
    'POST',
    {
      title: `Teste de Concorrência ${suffix}`,
      description: 'Evento criado para verificar inscrições simultâneas.',
      location: 'Laboratório de testes',

      startDate: new Date(Date.now() + 86400000).toISOString(),

      endDate: new Date(Date.now() + 90000000).toISOString(),

      capacity: 1,
      workload: 1,
    },
    admin.data.token,
  );

  assert.equal(event.status, 201, 'Falha ao criar evento');

  const eventId = event.data.id;

  console.log('Realizando duas inscrições simultâneas...');

  const results = await Promise.all(
    tokens.map((token) => api(`/events/${eventId}/register`, 'POST', undefined, token)),
  );

  console.table(
    results.map((result, index) => ({
      participant: index + 1,
      status: result.status,
      result: result.data.status || result.data.error,
    })),
  );

  const statuses = results.map((result) => result.status).sort((a, b) => a - b);

  assert.deepEqual(statuses, [201, 409]);

  const finalEvent = await api(`/events/${eventId}`);

  assert.equal(finalEvent.status, 200);

  assert.equal(finalEvent.data.confirmedRegistrations, 1);

  assert.equal(finalEvent.data.availableSpots, 0);

  console.log('Teste de concorrência concluído com sucesso.');

  console.log('O limite de vagas foi respeitado.');
}

try {
  await main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
