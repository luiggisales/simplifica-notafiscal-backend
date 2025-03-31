import { BadRequestException, HttpStatus, Injectable } from '@nestjs/common';
import { Prisma, RegimeTributario } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  CreateContribuinteDto,
  TipoRecolhimento,
} from './dto/create-contribuinte.dto';
import { UpdateContribuinteDto } from './dto/update-contribuinte.dto';

@Injectable()
export class ContribuinteService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    usuarioId: number,
    createContribuinteDto: CreateContribuinteDto,
  ) {
    // Validar se o usuário já possui um contribuinte
    const usuario = await this.prisma.usuario.findUnique({
      where: {
        id: usuarioId,
      },
      include: {
        contribuinte: true,
      },
    });

    if (!usuario) {
      throw new BadRequestException('Usuário nao encontrado');
    }

    if (usuario?.contribuinte) {
      throw new BadRequestException('Usuario já possui um contribuinte');
    }

    // Validar se o contribuinte já existe
    const contribuinte = await this.prisma.contribuinte.findUnique({
      where: {
        cnpj_cpf: createContribuinteDto?.cnpj_cpf,
      },
    });

    if (contribuinte) {
      throw new BadRequestException('Contribuinte já cadastrado');
    }

    // Garantir que todos os campos obrigatórios sejam strings
    const novoContribuinte = await this.prisma.contribuinte.create({
      data: {
        nome: createContribuinteDto.nome,
        razao_social: createContribuinteDto.razao_social,
        cnpj_cpf: createContribuinteDto.cnpj_cpf,
        logradouro: createContribuinteDto.logradouro || '',
        numero_casa: createContribuinteDto.numero_casa || '',
        complemento: createContribuinteDto.complemento || '',
        bairro: createContribuinteDto.bairro || '',
        codigo_municipio: createContribuinteDto.codigo_municipio || null,
        cep: createContribuinteDto.cep || '',
        telefone_comercial: createContribuinteDto.telefone_comercial || '',
        telefone_celular: createContribuinteDto.telefone_celular || '',
        uf: createContribuinteDto.uf || '',
        municipio: createContribuinteDto.municipio || '',
        inscricao_municipal: createContribuinteDto.inscricao_municipal || '',
        pis_pasep_nit: createContribuinteDto.pis_pasep_nit || '',
        faturamento: createContribuinteDto.faturamento || '',
        tipo_recolhimento:
          (createContribuinteDto.tipo_recolhimento as TipoRecolhimento) ||
          ('' as TipoRecolhimento),
        regime_tributario:
          (createContribuinteDto.regime_tributario as RegimeTributario) ||
          ('' as RegimeTributario),
        cnae: createContribuinteDto.cnae || '',
        CnaesSecundarios: {
          createMany: {
            data: createContribuinteDto.cnaesSecundarios || [],
          },
        },
        status: 'ATIVO',
        Usuario: {
          connect: {
            id: usuarioId,
          },
        },
      },
    });

    if (novoContribuinte) {
      await this.prisma.usuario.update({
        data: {
          isContribuinteCadastroCompleto: true,
        },
        where: {
          id: usuarioId,
        },
      });
    }

    return {
      message: 'Contribuinte criado com sucesso!',
      status: HttpStatus.CREATED,
      data: {
        ...novoContribuinte,
      },
    };
  }

  // Método para listar contribuintes com paginação, busca e filtro
  async findAll(
    page: number = 1,
    pageSize: number = 10,
    search: string = '', // Parâmetro de busca (nome, cnpj, etc.)
    filters: { [key: string]: string } = {}, // Filtros adicionais (como 'uf', 'bairro', etc.)
  ) {
    const skip = (page - 1) * pageSize; // Calcular o "skip" baseado na página
    const take = pageSize; // Número de itens por página

    // Filtros de busca dinâmicos
    const where: Prisma.ContribuinteWhereInput = {
      OR: [
        {
          nome: {
            contains: search, // Busca por nome (filtro dinâmico)
            mode: 'insensitive', // Insensível a maiúsculas/minúsculas
          },
        },
        {
          cnpj_cpf: {
            contains: search, // Busca por cnpj/cpf
            mode: 'insensitive',
          },
        },
        {
          razao_social: {
            contains: search, // Busca por razão social
            mode: 'insensitive',
          },
        },
      ],
      // Filtros adicionais, como 'uf', 'bairro', etc.
      ...filters,
    };

    const contribuintes = await this.prisma.contribuinte.findMany({
      skip: skip,
      take: take,
      where: where,
    });

    // Contar o total de contribuintes que atendem aos critérios de busca e filtro
    const totalCount = await this.prisma.contribuinte.count({
      where: where,
    });

    return {
      page,
      pageSize,
      totalCount,
      totalPages: Math.ceil(totalCount / pageSize),
      data: contribuintes,
    };
  }

  async findOne(id: number) {
    const contribuinte = await this.prisma.contribuinte.findUnique({
      where: { id },
    });

    return contribuinte;
  }

  update(id: number, updateContribuinteDto: UpdateContribuinteDto) {
    return {
      id,
      updateContribuinteDto,
    };
  }

  remove(id: number) {
    return `This action removes a #${id} contribuinte`;
  }
}
