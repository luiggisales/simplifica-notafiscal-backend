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

interface ServicoFortalezaCSV {
  codigoServico: string;
  descricao: string;
  aliquota: string;
  isNacional: string;
}

async function seedServicoPorMunicipioFortaleza() {
  // Busca o município de Fortaleza
  const municipio = await prisma.municipio.findUnique({
    where: { codigoIbge: '2304400' }, // Código IBGE de Fortaleza
  });

  if (!municipio) {
    throw new Error(
      'Município de Fortaleza não encontrado! Certifique-se de que ele está cadastrado na tabela Municipio.',
    );
  }

  // Limpa os dados anteriores de Fortaleza na tabela ServicoPorMunicipio
  await prisma.servicoPorMunicipio.deleteMany({
    where: { municipioId: municipio.id },
  });
  console.log(
    'Dados anteriores de Fortaleza removidos da tabela ServicoPorMunicipio.',
  );

  const csvFilePath = path.resolve(__dirname, '../servicos-fortaleza.csv');
  const servicosFortaleza: {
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
    .on('data', (row: ServicoFortalezaCSV) => {
      servicosFortaleza.push({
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
          data: servicosFortaleza,
          skipDuplicates: true,
        });

        console.log(
          `Populados ${servicosFortaleza.length} serviços para o município de Fortaleza com sucesso!`,
        );
      } catch (error) {
        console.error('Erro ao popular serviços para Fortaleza:', error);
      } finally {
        await prisma.$disconnect();
      }
    })
    .on('error', (error) => {
      console.error('Erro ao ler o CSV:', error);
      process.exit(1);
    });
}

void seedServicoPorMunicipioFortaleza();
