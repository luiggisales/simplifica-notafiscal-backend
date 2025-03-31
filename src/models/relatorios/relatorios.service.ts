import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Prisma, Usuario } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { NFSeService } from '../nota-fiscal/servico/nfse.service';
import { RelatorioNotasDto } from './dto/relatorio-notas.dto';

@Injectable()
export class RelatoriosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly nfseService: NFSeService,
  ) {}

  private verificarContribuinte(usuario: Usuario, contribuinteId: number) {
    if (
      usuario.role === 'CONTRIBUINTE' &&
      usuario.contribuinteId !== contribuinteId
    ) {
      throw new ForbiddenException(
        'Você não tem permissão para acessar este contribuinte',
      );
    }
  }

  async getNotasEmitidas(
    {
      dataInicio,
      dataFim,
      situacao,
      search,
      page = 1,
      pageSize = 10,
      orderBy = 'dataEmissao',
      orderDirection = 'desc',
      usuario,
    }: RelatorioNotasDto & { usuario: Usuario },
    contribuinteId: number,
  ) {
    // Verificação de permissão do contribuinte
    this.verificarContribuinte(usuario, contribuinteId);

    // Validação de paginação
    if (page < 1 || pageSize < 1) {
      throw new BadRequestException('page e pageSize devem ser maiores que 0');
    }

    const skip = (page - 1) * pageSize;

    // Filtros dinâmicos pro Prisma
    const where: Prisma.NotaFiscalWhereInput = {
      contribuinteId, // Sempre filtrar pelo contribuinteId da rota
    };

    if (dataInicio && dataFim && new Date(dataInicio) > new Date(dataFim)) {
      throw new BadRequestException(
        'dataInicio não pode ser maior que dataFim',
      );
    }

    if (dataInicio || dataFim) {
      where.dataEmissao = {};
      if (dataInicio) {
        const startDate = new Date(dataInicio);
        startDate.setUTCHours(0, 0, 0, 0); // Início do dia em UTC
        where.dataEmissao.gte = new Date(
          startDate.getTime() - 3 * 60 * 60 * 1000,
        ); // Ajuste pra UTC-3
      }
      if (dataFim) {
        const endDate = new Date(dataFim);
        endDate.setUTCHours(23, 59, 59, 999); // Fim do dia em UTC
        where.dataEmissao.lte = new Date(
          endDate.getTime() - 3 * 60 * 60 * 1000,
        ); // Ajuste pra UTC-3
      }
    }

    if (situacao) {
      where.status =
        situacao.toUpperCase() as Prisma.NotaFiscalWhereInput['status'];
    }

    if (search) {
      const trimmedSearch = search.trim();
      if (trimmedSearch) {
        const searchTerms = trimmedSearch.split(/\s+/);
        where.tomador = {
          OR: searchTerms.map((term) => ({
            OR: [
              { nome: { contains: term, mode: 'insensitive' } },
              { razaoSocial: { contains: term, mode: 'insensitive' } },
            ],
          })),
        };
      }
    }

    console.log('Filtros aplicados:', JSON.stringify(where, null, 2)); // Debug

    const [notasFiscais, total] = await Promise.all([
      this.prisma.notaFiscal.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: {
          [orderBy]: orderDirection,
        } as Prisma.NotaFiscalOrderByWithRelationInput,
        select: {
          id: true,
          numero: true,
          dataEmissao: true,
          status: true,
          valorTotal: true,
          tomador: {
            select: {
              nome: true,
              razaoSocial: true,
            },
          },
        },
      }),
      this.prisma.notaFiscal.count({ where }),
    ]);

    return {
      data: notasFiscais.map((nota) => ({
        id: nota.id,
        numero: nota.numero,
        dataEmissao: nota.dataEmissao.toISOString(),
        status: nota.status,
        valorTotal: nota.valorTotal,
        tomador: {
          nome:
            nota.tomador?.nome || nota.tomador?.razaoSocial || 'Não informado',
        },
      })),
      total,
      page,
      totalPages: Math.ceil(total / pageSize),
    };
  }
}
