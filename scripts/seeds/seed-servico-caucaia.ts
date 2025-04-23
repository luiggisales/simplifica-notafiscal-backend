/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient } from '@prisma/client';
import { parse } from 'csv-parse';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

// Carrega o arquivo .env
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

if (!process.env.DATABASE_URL) {
  console.error('Erro: DATABASE_URL não encontrado no arquivo .env.');
  process.exit(1);
}

const prisma = new PrismaClient();

interface ServicoCaucaiaCSV {
  codigoServico: string;
  descricao: string;
  aliquota: string;
  isNacional: string;
}

async function seedServicoPorMunicipioCaucaia() {
  // Busca o município de Caucaia
  const municipio = await prisma.municipio.findUnique({
    where: { codigoIbge: '2303709' }, // Código IBGE de Caucaia
  });

  if (!municipio) {
    throw new Error(
      'Município de Caucaia não encontrado! Certifique-se de que ele está cadastrado na tabela Municipio.',
    );
  }

  // Limpa os dados anteriores de Caucaia na tabela ServicoPorMunicipio
  await prisma.servicoPorMunicipio.deleteMany({
    where: { municipioId: municipio.id },
  });
  console.log(
    'Dados anteriores de Caucaia removidos da tabela ServicoPorMunicipio.',
  );

  const csvFilePath = path.resolve(__dirname, '../servicos-caucaia.csv');
  const servicosCaucaia: {
    municipioId: number;
    codigoServico: string;
    descricao: string;
    aliquota: number;
    isNacional: boolean;
    dataAtualizacao: Date;
  }[] = [];

  // Lê o CSV
  fs.createReadStream(csvFilePath)
    .pipe(parse({ delimiter: ',', columns: true }))
    .on('data', (row: ServicoCaucaiaCSV) => {
      servicosCaucaia.push({
        municipioId: municipio.id,
        codigoServico: row.codigoServico,
        descricao: row.descricao,
        aliquota: parseFloat(row.aliquota),
        isNacional: row.isNacional === 'true',
        dataAtualizacao: new Date(),
      });
    })
    .on('end', async () => {
      try {
        // Insere os serviços na tabela ServicoPorMunicipio
        await prisma.servicoPorMunicipio.createMany({
          data: servicosCaucaia,
          skipDuplicates: true,
        });

        console.log(
          `Populados ${servicosCaucaia.length} serviços para o município de Caucaia com sucesso!`,
        );
      } catch (error) {
        console.error('Erro ao popular serviços para Caucaia:', error);
      } finally {
        await prisma.$disconnect();
      }
    })
    .on('error', (error) => {
      console.error('Erro ao ler o CSV:', error);
      process.exit(1);
    });
}

void seedServicoPorMunicipioCaucaia();
