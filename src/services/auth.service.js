import { AppError } from '../errors/app.error.js';

import { findUserByEmail, createUser } from '../repositories/user.repository.js';

import { hashPassword, comparePassword } from '../utils/password.js';

import { generateToken } from '../utils/token.js';

export async function register(data) {
  const existingUser = await findUserByEmail(data.email);

  if (existingUser) {
    throw new AppError('E-mail já cadastrado', 409);
  }

  const passwordHash = await hashPassword(data.password);

  const user = await createUser({
    name: data.name,
    email: data.email,
    passwordHash,
    role: 'PARTICIPANT',
  });

  return user;
}

export async function login(data) {
  const user = await findUserByEmail(data.email);

  if (!user) {
    throw new AppError('E-mail ou senha inválidos', 401);
  }

  const passwordMatches = await comparePassword(data.password, user.passwordHash);

  if (!passwordMatches) {
    throw new AppError('E-mail ou senha inválidos', 401);
  }

  const token = generateToken(user);

  return {
    token,
    tokenType: 'Bearer',
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}
