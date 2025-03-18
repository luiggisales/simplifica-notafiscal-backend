import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import 'dotenv/config';
import { servicosCnaes } from './data/servicos-cnaes';

const prisma = new PrismaClient();

async function main() {
  // Verifique se o usuário admin já existe, caso contrário, crie-o
  const adminExists = await prisma.usuario.findFirst({
    where: { role: Role.ADMIN },
  });

  const hashedPassword = await bcrypt.hash(
    process.env.ADMIN_PASSWORD || 'admin',
    10,
  );

  if (!adminExists) {
    // Criação do usuário admin
    const email = process.env.ADMIN_EMAIL || 'admin@gmail.com';

    await prisma.usuario.create({
      data: {
        email,
        senha: hashedPassword,
        e_contribuinte: false,
        role: Role.ADMIN,
      },
    });

    console.log('Usuário admin criado com sucesso');
  } else {
    console.log('Usuário admin já existe');
  }

  // Popula a tabela ServicoCnae com dados iniciais
  const servicosCnaeExistentes = await prisma.servicoCnae.findMany();
  if (servicosCnaeExistentes.length === 0) {
    await prisma.servicoCnae.createMany({
      data: servicosCnaes,
      skipDuplicates: true,
    });

    console.log('Tabela ServicoCnae populada com sucesso');
  } else {
    console.log('Tabela ServicoCnae já contém dados');
  }
}

main()
  .catch((e) => {
    throw e;
  })
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  .finally(async () => {
    await prisma.$disconnect();
  });
