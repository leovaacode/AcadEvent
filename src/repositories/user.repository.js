import prisma from '../config/database.js';

const publicUserFields = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true,
};

export function findUserByEmail(email) {
  return prisma.user.findUnique({
    where: { email },
  });
}

export function findUserById(id) {
  return prisma.user.findUnique({
    where: { id },
    select: publicUserFields,
  });
}

export function createUser(data) {
  return prisma.user.create({
    data,
    select: publicUserFields,
  });
}

export function findAllUsers() {
  return prisma.user.findMany({
    select: publicUserFields,
    orderBy: {
      createdAt: 'desc',
    },
  });
}

export function updateUserRole(id, role) {
  return prisma.user.update({
    where: { id },
    data: { role },
    select: publicUserFields,
  });
}
