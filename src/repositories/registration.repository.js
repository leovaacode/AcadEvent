import prisma from '../config/database.js';

const certificateSelect = {
  select: {
    id: true,
    code: true,
    issuedAt: true,
  },
};

const registrationInclude = {
  event: {
    select: {
      id: true,
      title: true,
      location: true,
      startDate: true,
      endDate: true,
      workload: true,
    },
  },

  certificate: certificateSelect,
};

export function findRegistrationByUserAndEvent(userId, eventId, db = prisma) {
  return db.registration.findUnique({
    where: {
      userId_eventId: {
        userId,
        eventId,
      },
    },
  });
}

export function findRegistrationById(id, db = prisma) {
  return db.registration.findUnique({
    where: { id },
    include: registrationInclude,
  });
}

export function createRegistration(data, db = prisma) {
  return db.registration.create({
    data,
    include: registrationInclude,
  });
}

export function updateRegistration(id, data, db = prisma) {
  return db.registration.update({
    where: { id },
    data,
    include: registrationInclude,
  });
}

export function findRegistrationsByUser(userId) {
  return prisma.registration.findMany({
    where: { userId },

    include: registrationInclude,

    orderBy: {
      createdAt: 'desc',
    },
  });
}

export function findParticipantsByEvent(eventId) {
  return prisma.registration.findMany({
    where: {
      eventId,
    },

    select: {
      id: true,
      status: true,
      attended: true,
      createdAt: true,

      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },

      certificate: certificateSelect,
    },

    orderBy: {
      createdAt: 'asc',
    },
  });
}
