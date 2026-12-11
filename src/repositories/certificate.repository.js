import prisma from '../config/database.js';

const certificateInclude = {
  registration: {
    select: {
      id: true,

      user: {
        select: {
          id: true,
          name: true,
        },
      },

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
    },
  },
};

export function createCertificate(registrationId, db = prisma) {
  return db.certificate.create({
    data: {
      registrationId,
    },
    include: certificateInclude,
  });
}

export function findCertificatesByUser(userId) {
  return prisma.certificate.findMany({
    where: {
      registration: {
        userId,
      },
    },

    include: certificateInclude,

    orderBy: {
      issuedAt: 'desc',
    },
  });
}

export function findCertificateByCode(code) {
  return prisma.certificate.findUnique({
    where: { code },
    include: certificateInclude,
  });
}
