import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateTomadorDto } from './dto/create-tomador.dto';

@Injectable()
export class TomadorService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createTomadorDto: CreateTomadorDto, contribuinteId: number) {
    return this.prisma.$transaction(async (prisma) => {
      // Valida se o contribuinte existe
      const contribuinte = await prisma.contribuinte.findUnique({
        where: { id: contribuinteId },
      });

      if (!contribuinte) {
        throw new NotFoundException('Contribuinte não encontrado');
      }

      // Normaliza o cpfCnpj (remove caracteres não numéricos)
      const normalizedCpfCnpj = createTomadorDto.cpfCnpj.replace(/\D/g, '');

      // Verifica se já existe um tomador com o mesmo cpfCnpj para o mesmo contribuinte
      const existingTomadorWithCpfCnpj = await prisma.tomador.findFirst({
        where: {
          cpfCnpj: normalizedCpfCnpj,
          contribuinteId,
        },
      });

      if (existingTomadorWithCpfCnpj) {
        throw new BadRequestException(
          'Já existe um tomador com este CPF/CNPJ para este contribuinte',
        );
      }

      // Verifica se o email já está em uso por outro tomador do mesmo contribuinte (se fornecido)
      if (createTomadorDto.email) {
        const existingTomadorWithEmail = await prisma.tomador.findFirst({
          where: {
            email: createTomadorDto.email,
            contribuinteId,
          },
        });

        if (existingTomadorWithEmail) {
          throw new BadRequestException(
            'Email já está em uso por outro tomador deste contribuinte',
          );
        }
      }

      try {
        // Cria o tomador
        const tomador = await prisma.tomador.create({
          data: {
            ...createTomadorDto,
            cpfCnpj: normalizedCpfCnpj, // Usa o valor normalizado
            contribuinteId,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          select: {
            id: true,
            cpfCnpj: true,
            razaoSocial: true,
            nome: true,
            tipoPessoa: true,
            endereco: true,
            numero: true,
            bairro: true,
            cidade: true,
            estado: true,
            cep: true,
            municipio: true,
            uf: true,
            telefone: true,
            email: true,
            contribuinteId: true,
            createdAt: true,
            updatedAt: true,
            codigo_municipio: true,
          },
        });

        return {
          message: 'Tomador criado com sucesso.',
          data: tomador,
        };
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
          if (
            error.code === 'P2002' &&
            error.meta &&
            error.meta.target &&
            error.meta.target === 'cpfCnpj_unique'
          ) {
            throw new BadRequestException(
              'Já existe um tomador com este CPF/CNPJ',
            );
          }
        }
        throw error;
      }
    });
  }

  async findAllByContribuinte(contribuinteId: number) {
    return this.prisma.tomador.findMany({
      where: { contribuinteId },
      select: {
        id: true,
        cpfCnpj: true,
        razaoSocial: true,
        nome: true,
        tipoPessoa: true,
        endereco: true,
        numero: true,
        bairro: true,
        cidade: true,
        estado: true,
        cep: true,
        municipio: true,
        uf: true,
        telefone: true,
        email: true,
        contribuinteId: true,
        createdAt: true,
        updatedAt: true,
        codigo_municipio: true,
      },
    });
  }
}
