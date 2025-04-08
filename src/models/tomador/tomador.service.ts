import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Tomador } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateTomadorDto } from './dto/create-tomador.dto';

@Injectable()
export class TomadorService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    createTomadorDto: CreateTomadorDto,
    contribuinteId: number,
  ): Promise<Tomador> {
    return this.prisma.$transaction(async (prisma) => {
      // Valida se o contribuinte existe
      const contribuinte = await prisma.contribuinte.findUnique({
        where: { id: contribuinteId },
      });

      if (!contribuinte) {
        throw new NotFoundException('Contribuinte não encontrado');
      }

      // Verifica se já existe um tomador com o mesmo cpf_cnpj para o mesmo contribuinte
      const existingTomadorWithCpfCnpj = await prisma.tomador.findFirst({
        where: {
          cpf_cnpj: createTomadorDto.cpf_cnpj,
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
            cpf_cnpj: createTomadorDto.cpf_cnpj,
            razao_social: createTomadorDto.razao_social || '',
            nome: createTomadorDto.nome || '',
            tipo_pessoa: createTomadorDto.tipo_pessoa,
            endereco: createTomadorDto.endereco,
            numero: createTomadorDto.numero,
            bairro: createTomadorDto.bairro,
            codigoIbge: createTomadorDto.codigoIbge || null, // Novo campo
            cidade: createTomadorDto.cidade,
            estado: createTomadorDto.estado,
            cep: createTomadorDto.cep,
            uf: createTomadorDto.uf,
            telefone: createTomadorDto.telefone,
            email: createTomadorDto.email || '',
            contribuinteId,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          select: {
            id: true,
            cpf_cnpj: true,
            razao_social: true,
            nome: true,
            tipo_pessoa: true,
            endereco: true,
            numero: true,
            bairro: true,
            codigoIbge: true, // Novo campo
            cidade: true,
            estado: true,
            cep: true,
            uf: true,
            telefone: true,
            email: true,
            contribuinteId: true,
            createdAt: true,
            updatedAt: true,
          },
        });

        return tomador;
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
          if (
            error.code === 'P2002' &&
            error.meta &&
            (error.meta.target as string[]).includes('cpf_cnpj')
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

  async findAllByContribuinte(contribuinteId: number): Promise<Tomador[]> {
    return this.prisma.tomador.findMany({
      where: { contribuinteId },
      select: {
        id: true,
        cpf_cnpj: true,
        razao_social: true,
        nome: true,
        tipo_pessoa: true,
        endereco: true,
        numero: true,
        bairro: true,
        codigoIbge: true,
        cidade: true,
        estado: true,
        cep: true,
        uf: true,
        telefone: true,
        email: true,
        contribuinteId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }
}
