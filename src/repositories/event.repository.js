import prisma from '../config/database.js';

const eventInclude = {
  organizer: {
    select: {
      id: true,
      name: true,
    },
  },

  _count: {
    select: {
      registrations: {
        where: {
          status: 'CONFIRMED',
        },
      },
    },
  },
};

export function createEvent(data) {
  return prisma.event.create({
    data,
    include: eventInclude,
  });
}

export function findEventById(id, db = prisma) {
  return db.event.findUnique({
    where: { id },
    include: eventInclude,
  });
}

export function findAllEvents({ where, skip, take }) {
  return prisma.$transaction([
    prisma.event.findMany({
      where,
      skip,
      take,
      include: eventInclude,
      orderBy: [{ startDate: 'asc' }, { id: 'asc' }],
    }),

    prisma.event.count({
      where,
    }),
  ]);
}

export function updateEvent(id, data, db = prisma) {
  return db.event.update({
    where: { id },
    data,
    include: eventInclude,
  });
}

export function deleteEvent(id, db = prisma) {
  return db.event.delete({
    where: { id },
  });
}

export function countEventRegistrations(eventId, db = prisma) {
  return db.registration.count({
    where: {
      eventId,
    },
  });
}

export async function runEventTransaction(operation) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      return await prisma.$transaction(operation, {
        isolationLevel: 'Serializable',
      });
    } catch (error) {
      if (error.code !== 'P2034' || attempt === 3) {
        throw error;
      }
    }
  }
}

export function updateEventImage(id, imageUrl, db = prisma) {
  return db.event.update({
    where: { id },
    data: { imageUrl },
    include: eventInclude,
  });
}
