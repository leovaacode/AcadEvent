import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import request from 'supertest';
import bcrypt from 'bcrypt';

vi.mock('../src/repositories/user.repository.js', () => ({
  findUserByEmail: vi.fn(),
  findUserById: vi.fn(),
  createUser: vi.fn(),
  findAllUsers: vi.fn(),
  updateUserRole: vi.fn(),
}));

import app from '../src/app.js';

import {
  findUserByEmail,
  findUserById,
  createUser,
  findAllUsers,
  updateUserRole,
} from '../src/repositories/user.repository.js';

import { generateToken } from '../src/utils/token.js';

const user = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  name: 'Participante Teste',
  email: 'teste@example.com',
  role: 'PARTICIPANT',
};

const admin = {
  id: '550e8400-e29b-41d4-a716-446655440001',
  name: 'Administrador',
  email: 'admin@example.com',
  role: 'ADMIN',
};

const validRegistration = {
  name: 'Participante Teste',
  email: 'teste@example.com',
  password: 'SenhaTeste123!',
};

beforeEach(() => {
  vi.resetAllMocks();

  vi.stubEnv('JWT_SECRET', 'chave-exclusiva-de-testes-automatizados-acadevent');

  vi.stubEnv('JWT_EXPIRES_IN', '1h');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('Cadastro de usuários', () => {
  it('deve cadastrar um participante', async () => {
    findUserByEmail.mockResolvedValue(null);
    createUser.mockResolvedValue(user);

    const response = await request(app).post('/api/v1/auth/register').send(validRegistration);

    expect(response.status).toBe(201);
    expect(response.body.role).toBe('PARTICIPANT');
    expect(response.body).not.toHaveProperty('passwordHash');

    const data = createUser.mock.calls[0][0];

    expect(data.passwordHash).not.toBe(validRegistration.password);

    expect(await bcrypt.compare(validRegistration.password, data.passwordHash)).toBe(true);
  });

  it('deve impedir o cadastro com e-mail duplicado', async () => {
    findUserByEmail.mockResolvedValue(user);

    const response = await request(app).post('/api/v1/auth/register').send(validRegistration);

    expect(response.status).toBe(409);
    expect(createUser).not.toHaveBeenCalled();
  });

  it('deve rejeitar um e-mail inválido', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({
        ...validRegistration,
        email: 'email-invalido',
      });

    expect(response.status).toBe(400);
  });

  it('deve rejeitar uma senha muito curta', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({
        ...validRegistration,
        password: '123',
      });

    expect(response.status).toBe(400);
  });

  it('deve impedir o cadastro público como administrador', async () => {
    findUserByEmail.mockResolvedValue(null);
    createUser.mockResolvedValue(user);

    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({
        ...validRegistration,
        role: 'ADMIN',
      });

    expect(response.status).toBe(201);
    expect(createUser.mock.calls[0][0].role).toBe('PARTICIPANT');
  });
});

describe('Login', () => {
  it('deve retornar um token para credenciais válidas', async () => {
    const passwordHash = await bcrypt.hash(validRegistration.password, 4);

    findUserByEmail.mockResolvedValue({
      ...user,
      passwordHash,
    });

    const response = await request(app).post('/api/v1/auth/login').send({
      email: user.email,
      password: validRegistration.password,
    });

    expect(response.status).toBe(200);
    expect(response.body.token).toEqual(expect.any(String));
    expect(response.body.user).not.toHaveProperty('passwordHash');
  });

  it('deve rejeitar uma senha incorreta', async () => {
    const passwordHash = await bcrypt.hash(validRegistration.password, 4);

    findUserByEmail.mockResolvedValue({
      ...user,
      passwordHash,
    });

    const response = await request(app).post('/api/v1/auth/login').send({
      email: user.email,
      password: 'senha-incorreta',
    });

    expect(response.status).toBe(401);
  });

  it('deve rejeitar um usuário inexistente', async () => {
    findUserByEmail.mockResolvedValue(null);

    const response = await request(app).post('/api/v1/auth/login').send({
      email: user.email,
      password: validRegistration.password,
    });

    expect(response.status).toBe(401);
  });
});

describe('Autenticação e autorização', () => {
  it('deve impedir acesso sem token', async () => {
    const response = await request(app).get('/api/v1/users/me');

    expect(response.status).toBe(401);
  });

  it('deve impedir acesso com token inválido', async () => {
    const response = await request(app)
      .get('/api/v1/users/me')
      .set('Authorization', 'Bearer token-invalido');

    expect(response.status).toBe(401);
  });

  it('deve retornar o perfil autenticado', async () => {
    findUserById.mockResolvedValue(user);

    const token = generateToken(user);

    const response = await request(app)
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.id).toBe(user.id);
  });

  it('deve impedir um participante de listar usuários', async () => {
    findUserById.mockResolvedValue(user);

    const token = generateToken(user);

    const response = await request(app)
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(403);
  });

  it('deve permitir que o administrador liste usuários', async () => {
    findUserById.mockResolvedValue(admin);
    findAllUsers.mockResolvedValue([admin, user]);

    const token = generateToken(admin);

    const response = await request(app)
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(2);
  });

  it('deve permitir que o administrador altere perfis', async () => {
    findUserById.mockResolvedValueOnce(admin).mockResolvedValueOnce(user);

    updateUserRole.mockResolvedValue({
      ...user,
      role: 'ORGANIZER',
    });

    const token = generateToken(admin);

    const response = await request(app)
      .patch(`/api/v1/users/${user.id}/role`)
      .set('Authorization', `Bearer ${token}`)
      .send({ role: 'ORGANIZER' });

    expect(response.status).toBe(200);
    expect(response.body.role).toBe('ORGANIZER');
  });

  it('deve impedir um participante de alterar perfis', async () => {
    findUserById.mockResolvedValue(user);

    const token = generateToken(user);

    const response = await request(app)
      .patch(`/api/v1/users/${admin.id}/role`)
      .set('Authorization', `Bearer ${token}`)
      .send({ role: 'ADMIN' });

    expect(response.status).toBe(403);
    expect(updateUserRole).not.toHaveBeenCalled();
  });

  it('deve impedir o administrador de alterar o próprio perfil', async () => {
    findUserById.mockResolvedValue(admin);

    const token = generateToken(admin);

    const response = await request(app)
      .patch(`/api/v1/users/${admin.id}/role`)
      .set('Authorization', `Bearer ${token}`)
      .send({ role: 'PARTICIPANT' });

    expect(response.status).toBe(403);
    expect(updateUserRole).not.toHaveBeenCalled();
  });
});
