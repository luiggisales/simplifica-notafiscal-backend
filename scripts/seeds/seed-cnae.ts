import { PrismaClient } from '@prisma/client';
import axios from 'axios';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Carrega o arquivo .env
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

if (!process.env.DATABASE_URL) {
  console.error('Erro: DATABASE_URL não encontrado no arquivo .env.');
  process.exit(1);
}

const prisma = new PrismaClient();

interface CnaeFromApi {
  id: string; // Ex.: "24133"
  descricao: string; // Ex.: "Fabricação de letras, letreiros e placas de qualquer material, exceto luminosos"
}

async function seedCnae() {
  try {
    // Limpa os dados anteriores da tabela Cnae
    await prisma.cnae.deleteMany();
    console.log('Dados anteriores removidos da tabela Cnae.');

    // Faz a requisição à API do IBGE
    const response = await axios.get(
      'https://servicodados.ibge.gov.br/api/v2/cnae/classes/',
    );
    const cnaesFromApi: CnaeFromApi[] = response.data;

    const cnaesToInsert: {
      codigo: string;
      descricao: string;
      createdAt: Date;
      updatedAt: Date;
    }[] = [];

    // Adiciona manualmente os CNAEs conhecidos (subclasses específicas do contribuinte)
    const cnaesManuais = [
      {
        codigo: '2413-3/00',
        descricao:
          'Fabricação de letras, letreiros e placas de qualquer material, exceto luminosos',
      },
      {
        codigo: '3299-0/04',
        descricao: 'Fabricação de painéis e letreiros luminosos',
      },
      {
        codigo: '4329-1/01',
        descricao: 'Instalação de painéis publicitários',
      },
    ];

    for (const cnae of cnaesManuais) {
      cnaesToInsert.push({
        codigo: cnae.codigo,
        descricao: cnae.descricao,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    // Processa os CNAEs da API
    for (const cnae of cnaesFromApi) {
      // Formata o código da classe para o formato de subclasse (ex.: "24133" -> "2413-3/00")
      const codigoFormatado = `${cnae.id.slice(0, 4)}-${cnae.id.slice(4)}/00`;

      // Evita duplicatas com os CNAEs manuais
      if (!cnaesManuais.some((manual) => manual.codigo === codigoFormatado)) {
        cnaesToInsert.push({
          codigo: codigoFormatado,
          descricao: cnae.descricao,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
    }

    // Insere os CNAEs na tabela
    await prisma.cnae.createMany({
      data: cnaesToInsert,
      skipDuplicates: true,
    });

    console.log(`Populados ${cnaesToInsert.length} CNAEs com sucesso!`);
  } catch (error) {
    console.error('Erro ao popular CNAEs:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

void seedCnae();
