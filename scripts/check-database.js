import prisma from '../src/config/database.js';

async function checkDatabase() {
  try {
    await prisma.$connect();

    console.log('Conexão com PostgreSQL estabelecida.');

    const users = await prisma.user.count();
    const events = await prisma.event.count();
    const registrations = await prisma.registration.count();
    const certificates = await prisma.certificate.count();

    console.table({
      users,
      events,
      registrations,
      certificates,
    });

    console.log('Banco de dados verificado com sucesso.');
  } catch (error) {
    console.error('Erro ao conectar ao banco de dados:');
    console.error(error.message);

    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

await checkDatabase();
