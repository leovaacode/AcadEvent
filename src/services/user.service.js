import { AppError } from '../errors/app.error.js';

import { findUserById, findAllUsers, updateUserRole } from '../repositories/user.repository.js';

export async function getUserProfile(id) {
  const user = await findUserById(id);

  if (!user) {
    throw new AppError('Usuário não encontrado', 404);
  }

  return user;
}

export async function listUsers() {
  return findAllUsers();
}

export async function changeUserRole(id, role, requesterId) {
  if (id === requesterId) {
    throw new AppError('Não é permitido alterar o próprio perfil de acesso', 403);
  }

  const user = await findUserById(id);

  if (!user) {
    throw new AppError('Usuário não encontrado', 404);
  }

  return updateUserRole(id, role);
}
