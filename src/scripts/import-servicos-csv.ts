/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient } from '@prisma/client';
import { parse } from 'csv-parse';
import * as fs from 'fs';

const prisma = new PrismaClient();

interface ServicoCsv {
  'CÓDIGOS DE TRIBUTAÇÃO NACIONAL': string;
  ITEM: string;
  SUBITEM: string;
  'DESDOBRO NACIONAL': string;
  DESCRIÇÃO: string;
}

async function importServicosFromCsv() {
  try {
    console.log('Iniciando importação de serviços do CSV...');

    const csvFilePath =
      '../data/AnexoB-ListasServNac_NBS-SNNFSe_V1.00.02-Produção.csv';

    if (!fs.existsSync(csvFilePath)) {
      throw new Error(`Arquivo CSV não encontrado em: ${csvFilePath}`);
    }

    // Limpa a tabela antes de importar
    await prisma.servicoCnae.deleteMany();
    console.log('Tabela ServicoCnae limpa.');

    const servicosMap = new Map<
      string,
      { codigoServico: string; descricao: string }
    >();
    let totalLinhasLidas = 0;
    let linhasIgnoradas = 0;

    const fileStream = fs
      .createReadStream(csvFilePath, { encoding: 'utf-8' })
      .pipe(
        parse({
          delimiter: ',',
          columns: true,
          skip_empty_lines: true,
          trim: true,
          quote: '"',
          escape: '"',
          relax_column_count: true,
          relax_quotes: true,
        }),
      );

    fileStream.on('data', (row: ServicoCsv) => {
      totalLinhasLidas++;
      if (totalLinhasLidas === 1) {
        console.log('Nomes das colunas no CSV:', Object.keys(row));
      }

      const codigoServico = row['CÓDIGOS DE TRIBUTAÇÃO NACIONAL'];
      const descricao = row['DESCRIÇÃO'];

      // Ignora linhas sem CÓDIGOS DE TRIBUTAÇÃO NACIONAL
      if (!codigoServico || !codigoServico.trim()) {
        linhasIgnoradas++;
        console.warn(
          `Linha ${totalLinhasLidas} ignorada - Código de tributação nacional ausente: ${JSON.stringify(row)}`,
        );
        return;
      }

      // Ignora linhas sem DESCRIÇÃO (opcional, dependendo do requisito)
      if (!descricao || !descricao.trim()) {
        linhasIgnoradas++;
        console.warn(
          `Linha ${totalLinhasLidas} ignorada - Descrição ausente: ${JSON.stringify(row)}`,
        );
        return;
      }

      // Se o código já existe no Map, não adiciona (mantém a primeira ocorrência)
      if (!servicosMap.has(codigoServico)) {
        servicosMap.set(codigoServico, {
          codigoServico: codigoServico.trim(),
          descricao: descricao.trim(),
        });
        console.log(
          `Linha ${totalLinhasLidas} adicionada: ${codigoServico} - ${descricao}`,
        );
      } else {
        console.log(
          `Linha ${totalLinhasLidas} ignorada - Código duplicado: ${codigoServico}`,
        );
      }
    });

    fileStream.on('end', async () => {
      console.log(`Total de linhas lidas do CSV: ${totalLinhasLidas}`);
      console.log(`Total de linhas ignoradas: ${linhasIgnoradas}`);
      console.log(
        `Total de serviços únicos a serem importados: ${servicosMap.size}`,
      );

      // Converte o Map para um array de objetos
      const servicos = Array.from(servicosMap.values());

      // Insere os registros no banco
      const result = await prisma.servicoCnae.createMany({
        data: servicos,
      });

      console.log(`${result.count} serviços importados com sucesso!`);

      // Verifica a contagem no banco para confirmar
      const count = await prisma.servicoCnae.count();
      console.log(`Total de registros no banco: ${count}`);

      await prisma.$disconnect();
    });

    fileStream.on('error', (error) => {
      console.error('Erro ao ler o arquivo CSV:', error);
      void prisma.$disconnect();
    });
  } catch (error) {
    console.error('Erro ao importar serviços:', error);
    await prisma.$disconnect();
  }
}

void importServicosFromCsv();
