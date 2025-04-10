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

interface ServicoIcoCSV {
  codigoServico: string;
  descricao: string;
  aliquota: string;
  isNacional: string;
}

async function seedServicoPorMunicipioIco() {
  // Busca o município de Ico
  const municipio = await prisma.municipio.findUnique({
    where: { codigoIbge: '2305407' }, // Código IBGE de Icó
  });

  if (!municipio) {
    throw new Error(
      'Município de Icó não encontrado! Certifique-se de que ele está cadastrado na tabela Municipio.',
    );
  }

  // Limpa os dados anteriores de Ico na tabela ServicoPorMunicipio
  await prisma.servicoPorMunicipio.deleteMany({
    where: { municipioId: municipio.id },
  });
  console.log(
    'Dados anteriores de Icó removidos da tabela ServicoPorMunicipio.',
  );

  const csvFilePath = path.resolve(__dirname, '../servicos-ico.csv');
  const servicosIco: {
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
    .on('data', (row: ServicoIcoCSV) => {
      servicosIco.push({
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
          data: servicosIco,
          skipDuplicates: true,
        });

        console.log(
          `Populados ${servicosIco.length} serviços para o município de Icó com sucesso!`,
        );
      } catch (error) {
        console.error('Erro ao popular serviços para Icó:', error);
      } finally {
        await prisma.$disconnect();
      }
    })
    .on('error', (error) => {
      console.error('Erro ao ler o CSV:', error);
      process.exit(1);
    });
}

void seedServicoPorMunicipioIco();
