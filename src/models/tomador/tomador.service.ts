import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Tomador } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateTomadorDto } from './dto/create-tomador.dto';
import { GetMyTomadoresQueryDto } from './dto/get-tomador.dto';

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

  async findAllByContribuinte(
    contribuinteId: number,
    query: GetMyTomadoresQueryDto,
  ): Promise<{
    data: Tomador[];
    total: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  }> {
    const {
      page = 1,
      pageSize = 10,
      search,
      dataInicio,
      dataFim,
      cpf_cnpj,
      razao_social,
      nome,
      tipo_pessoa,
      orderBy = 'createdAt',
      orderDirection = 'desc',
    } = query;

    const skip = (page - 1) * pageSize;

    // Validação de dataInicio e dataFim
    if (dataInicio && dataFim && new Date(dataInicio) > new Date(dataFim)) {
      throw new BadRequestException(
        'dataInicio não pode ser maior que dataFim',
      );
    }

    const where: Prisma.TomadorWhereInput = {
      contribuinteId,
    };

    // Filtros específicos
    if (cpf_cnpj) {
      where.cpf_cnpj = { contains: cpf_cnpj, mode: 'insensitive' };
    }

    if (razao_social) {
      where.razao_social = { contains: razao_social, mode: 'insensitive' };
    }

    if (nome) {
      where.nome = { contains: nome, mode: 'insensitive' };
    }

    if (tipo_pessoa) {
      where.tipo_pessoa = tipo_pessoa;
    }

    // Filtro de data
    if (dataInicio || dataFim) {
      where.createdAt = {};
      if (dataInicio) {
        where.createdAt.gte = new Date(dataInicio);
      }
      if (dataFim) {
        where.createdAt.lte = new Date(dataFim);
      }
    }

    // Filtro de busca geral (search)
    if (search) {
      const trimmedSearch = search.trim();
      if (trimmedSearch) {
        where.OR = [
          { cpf_cnpj: { contains: trimmedSearch, mode: 'insensitive' } },
          { razao_social: { contains: trimmedSearch, mode: 'insensitive' } },
          { nome: { contains: trimmedSearch, mode: 'insensitive' } },
        ];
      }
    }

    // Ordenação
    const validOrderFields = [
      'id',
      'cpf_cnpj',
      'razao_social',
      'nome',
      'createdAt',
      'updatedAt',
    ];
    const orderField = validOrderFields.includes(orderBy)
      ? orderBy
      : 'createdAt';

    const tomadores = await this.prisma.tomador.findMany({
      where,
      skip,
      take: Number(pageSize),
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
      orderBy: {
        [orderField]: orderDirection,
      },
    });

    const total = await this.prisma.tomador.count({ where });

    const totalPages = Math.ceil(total / pageSize);

    return {
      data: tomadores,
      total,
      totalPages,
      currentPage: page,
      pageSize,
    };
  }
}
