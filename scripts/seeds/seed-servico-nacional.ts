/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient } from '@prisma/client';
import { parse } from 'csv-parse';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

// Carrega o arquivo .env da raiz do projeto
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

// Verifica se o DATABASE_URL foi carregado
if (!process.env.DATABASE_URL) {
  console.error('Erro: DATABASE_URL não encontrado no arquivo .env.');
  process.exit(1);
}

const prisma = new PrismaClient();

interface ServicoNacionalCSV {
  'CÓDIGOS DE TRIBUTAÇÃO NACIONAL': string;
  ITEM: string;
  SUBITEM: string;
  'DESDOBRO NACIONAL': string;
  DESCRIÇÃO: string;
}

async function seedServicoNacional() {
  const csvFilePath = path.resolve(__dirname, '../servicos-nacionais.csv');
  const servicosNacionais: { codigo: string; descricao: string }[] = [];

  // Lê o CSV
  fs.createReadStream(csvFilePath)
    .pipe(parse({ delimiter: ',', columns: true }))
    .on('data', (row: ServicoNacionalCSV) => {
      const codigoTributacao = row['CÓDIGOS DE TRIBUTAÇÃO NACIONAL'];

      // Só processa linhas que têm um código de tributação (ex.: "010101")
      if (codigoTributacao) {
        // Formata o código (ex.: "010101" -> "01.01.01")
        const codigoFormatado = `${codigoTributacao.slice(0, 2)}.${codigoTributacao.slice(2, 4)}.${codigoTributacao.slice(4, 6)}`;
        const descricao = row['DESCRIÇÃO'];

        servicosNacionais.push({
          codigo: codigoFormatado,
          descricao: descricao,
        });
      }
    })
    .on('end', async () => {
      try {
        // Insere os serviços na tabela ServicoNacional
        await prisma.servicoNacional.createMany({
          data: servicosNacionais,
          skipDuplicates: true, // Evita duplicatas caso o script seja executado mais de uma vez
        });

        console.log(
          `Populados ${servicosNacionais.length} serviços nacionais com sucesso!`,
        );
      } catch (error) {
        console.error('Erro ao popular serviços nacionais:', error);
      } finally {
        await prisma.$disconnect();
      }
    })
    .on('error', (error) => {
      console.error('Erro ao ler o CSV:', error);
      process.exit(1);
    });
}

void seedServicoNacional();
