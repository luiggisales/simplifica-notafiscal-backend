/* eslint-disable @typescript-eslint/no-unsafe-return */
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Role, Usuario } from '@prisma/client';
import { generateXmlNFSe } from 'src/models/utils/generate-xml-nfse';
import { PrismaService } from 'src/prisma/prisma.service';
import { NotaFiscalUtilsService } from '../nota-fiscal.-utils.service';
import { CreateNotaFiscalServicoDto } from './dto/servico/create-nfs-e.dto';
import { FindAllNfseDto } from './dto/servico/find-all-nfs-e.dto';
import {
  FindAllNfseHistoricoDto,
  TimeRange,
} from './dto/servico/find-all-nfse-historico.dto';

@Injectable()
export class NFSeService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notafiscalUtilsService: NotaFiscalUtilsService,
  ) {}

  private verificarUsuarioContribuinte(usuario: Usuario) {
    if (usuario.role !== Role.CONTRIBUINTE) {
      throw new BadRequestException('Apenas contribuintes podem emitir NFSe.');
    }

    if (!usuario.e_contribuinte || !usuario.contribuinteId) {
      throw new BadRequestException(
        'Para emitir NFSe, o contribuinte precisa estar cadastrado.',
      );
    }
  }

  private async verificarContribuinte(
    usuario: Usuario,
    contribuinteId: number,
  ) {
    if (
      usuario.role === Role.CONTRIBUINTE &&
      usuario.contribuinteId !== contribuinteId
    ) {
      throw new BadRequestException(
        'Você não pode manipular notas fiscais de outros contribuintes.',
      );
    }

    const contribuinte = await this.prisma.contribuinte.findUnique({
      where: { id: contribuinteId },
      include: { CnaesSecundarios: true, Usuario: true },
    });

    if (!contribuinte) {
      throw new NotFoundException('Contribuinte não encontrado.');
    }

    if (contribuinte.status !== 'ATIVO') {
      throw new BadRequestException(
        'Contribuinte inativo, não pode emitir NFS-e.',
      );
    }

    return contribuinte;
  }

  async create(
    usuario: Usuario,
    createNotaFiscalServicoDto: CreateNotaFiscalServicoDto,
  ) {
    return await this.prisma.$transaction(async (prisma) => {
      this.verificarUsuarioContribuinte(usuario);

      const contribuinte = await this.verificarContribuinte(
        usuario,
        createNotaFiscalServicoDto.contribuinteId,
      );

      const tomador = await prisma.tomador.findUnique({
        where: { id: createNotaFiscalServicoDto.tomadorId }, // Ajuste aqui pra usar tomadorId
      });

      if (!tomador) {
        throw new NotFoundException('Tomador não encontrado.');
      }

      if (tomador.contribuinteId !== contribuinte.id) {
        throw new BadRequestException(
          'O tomador selecionado não pertence a este contribuinte.',
        );
      }

      const { numero, serie } =
        await this.notafiscalUtilsService.gerarNumeroESerie(
          contribuinte.id,
          'SERVICO',
        );

      // Valida os serviços
      for (const servico of createNotaFiscalServicoDto.servicos) {
        await this.notafiscalUtilsService.validarServico(servico.codigo);
      }

      // Ajusta os serviços com valores padrão
      createNotaFiscalServicoDto.servicos =
        createNotaFiscalServicoDto.servicos.map((servico) => {
          if (servico.valor <= 0) {
            throw new BadRequestException(
              `Valor do serviço ${servico.codigo} deve ser maior que zero.`,
            );
          }
          return {
            ...servico,
            valorDeducoes: servico.valorDeducoes ?? 0,
          };
        });

      const valorTotal = createNotaFiscalServicoDto.servicos.reduce(
        (total, servico) =>
          total + (servico.valor - (servico.valorDeducoes || 0)),
        0,
      );
      if (valorTotal <= 0) {
        throw new BadRequestException(
          'Valor total da nota deve ser maior que zero após deduções.',
        );
      }

      const faturamento = parseFloat(contribuinte.faturamento || '0');
      const tipoTomador = tomador.tipoPessoa;

      const { servicosDetalhados, totalImposto, totalImpostosDevidos } =
        await this.notafiscalUtilsService.calcularImpostos(
          createNotaFiscalServicoDto.servicos.map((s) => ({
            codigo: s.codigo,
            discriminacao: s.discriminacao,
            valor: s.valor,
            valorDeducoes: s.valorDeducoes,
            aliquota: s.aliquota, // Passa a alíquota informada pelo usuário
          })),
          contribuinte.regime_tributario,
          faturamento,
          createNotaFiscalServicoDto.issRetido || false,
          createNotaFiscalServicoDto.pisRetido || false,
          createNotaFiscalServicoDto.cofinsRetido || false,
          createNotaFiscalServicoDto.irRetido || false,
          createNotaFiscalServicoDto.csllRetido || false,
          createNotaFiscalServicoDto.inssRetido || false,
          tipoTomador,
          contribuinte.tipo_recolhimento,
        );

      if (
        !servicosDetalhados ||
        totalImposto === undefined ||
        totalImposto < 0 ||
        totalImpostosDevidos === undefined ||
        totalImpostosDevidos < 0
      ) {
        throw new BadRequestException('Erro ao calcular impostos da NFS-e.');
      }

      const chaveAcesso = this.notafiscalUtilsService.gerarChaveAcesso({
        ufs: contribuinte.uf ?? 'SP',
        anoMes: new Date().toISOString().slice(0, 7).replace('-', ''),
        cnpj: contribuinte.cnpj_cpf.replace(/[^\d]+/g, ''),
        modelo: '55',
        serie,
        numero,
        tipoEmissao: '1',
        tipoNotaFiscal: 'SERVICO',
      });

      const discriminacaoGeral =
        createNotaFiscalServicoDto.discriminacao ||
        servicosDetalhados.map((s) => s.descricao).join('; ');

      const notaFiscal = await prisma.notaFiscal.create({
        data: {
          numero,
          serie,
          dataEmissao: new Date(),
          tipo: 'SERVICO',
          status: 'EMITIDA',
          naturezaOperacao: createNotaFiscalServicoDto.naturezaOperacao,
          valorTotal,
          chaveAcesso,
          discriminacao: discriminacaoGeral,
          issRetido: createNotaFiscalServicoDto.issRetido || false,
          pisRetido: createNotaFiscalServicoDto.pisRetido || false,
          cofinsRetido: createNotaFiscalServicoDto.cofinsRetido || false,
          irRetido: createNotaFiscalServicoDto.irRetido || false,
          csllRetido: createNotaFiscalServicoDto.csllRetido || false,
          inssRetido: createNotaFiscalServicoDto.inssRetido || false,
          contribuinteId: createNotaFiscalServicoDto.contribuinteId,
          tomadorId: tomador.id,
          servicos: {
            create: servicosDetalhados.map((servico) => ({
              codigo: servico.codigo,
              discriminacao: servico.descricao,
              valor: servico.valorBase,
              codigoTributacaoMunicipio: servico.codigoTributacaoMunicipio,
              aliquota: servico.aliquota,
              valorDeducoes: servico.valorDeducoes,
              impostos: {
                create: {
                  valorIss: servico.impostos.valorIss,
                  valorPis: servico.impostos.valorPis,
                  valorCofins: servico.impostos.valorCofins,
                  valorInss: servico.impostos.valorInss,
                  valorIr: servico.impostos.valorIr,
                  valorCsll: servico.impostos.valorCsll,
                  valorLiquido: servico.impostos.valorLiquido,
                },
              },
            })),
          },
        },
        include: {
          servicos: { include: { impostos: true } },
          tomador: true,
          contribuinte: true,
          nfseDetalhes: true,
        },
      });

      const codigoVerificacao =
        this.notafiscalUtilsService.gerarCodigoVerificacao();

      let xmlNFSe: string;
      try {
        xmlNFSe = generateXmlNFSe({
          numero: notaFiscal.numero,
          serie: notaFiscal.serie,
          dataEmissao: notaFiscal.dataEmissao,
          naturezaOperacao: notaFiscal.naturezaOperacao,
          prestador: {
            nome: contribuinte.nome,
            razao_social: contribuinte.razao_social,
            cnpj_cpf: contribuinte.cnpj_cpf,
            logradouro: contribuinte.logradouro || '',
            numero_casa: contribuinte.numero_casa || '',
            complemento: contribuinte.complemento || '',
            bairro: contribuinte.bairro || '',
            codigo_municipio: contribuinte.codigo_municipio || null,
            cep: contribuinte.cep || '',
            telefone_celular: contribuinte.telefone_celular || '',
            telefone_comercial: contribuinte.telefone_comercial || '',
            uf: contribuinte.uf || '',
            municipio: contribuinte.municipio || '',
            inscricao_municipal: contribuinte.inscricao_municipal || '',
            pis_pasep_nit: contribuinte.pis_pasep_nit || '',
            faturamento: contribuinte.faturamento || '',
            tipo_recolhimento: contribuinte.tipo_recolhimento,
            regime_tributario: contribuinte.regime_tributario,
            status: contribuinte.status,
            cnae: contribuinte.cnae,
            usuario: contribuinte.Usuario ?? ({} as Usuario),
          },
          tomador: {
            tipoPessoa: tomador.tipoPessoa,
            cpfCnpj: tomador.cpfCnpj,
            razaoSocial: tomador.razaoSocial,
            nome: tomador.nome,
            endereco: tomador.endereco || '',
            numero: tomador.numero || '',
            bairro: tomador.bairro || '',
            codigo_municipio: tomador.codigo_municipio || null,
            cidade: tomador.cidade || '',
            estado: tomador.estado || '',
            cep: tomador.cep || '',
            municipio: tomador.municipio || '',
            uf: tomador.uf || '',
            telefone: tomador.telefone || '',
            email: tomador.email || '',
            contribuinteId: tomador.contribuinteId,
          },
          servicos: servicosDetalhados,
          valorTotal,
          issRetido: createNotaFiscalServicoDto.issRetido || false,
          pisRetido: createNotaFiscalServicoDto.pisRetido || false,
          cofinsRetido: createNotaFiscalServicoDto.cofinsRetido || false,
          irRetido: createNotaFiscalServicoDto.irRetido || false,
          csllRetido: createNotaFiscalServicoDto.csllRetido || false,
          inssRetido: createNotaFiscalServicoDto.inssRetido || false,
          codigoVerificacao,
        });
      } catch (error) {
        console.error('Erro ao gerar XML da NFS-e:', error);
        throw new BadRequestException(
          'Erro ao gerar XML da NFS-e: ' + error.message,
        );
      }

      const nfseDetalhes = await prisma.nfseDetalhes.create({
        data: {
          codigoVerificacao,
          xml: xmlNFSe,
          notaFiscalId: notaFiscal.id,
        },
      });

      return {
        message: 'Nota Fiscal de Serviço criada com sucesso.',
        data: {
          ...notaFiscal,
          xml: xmlNFSe,
          nfseDetalhes,
          impostos: {
            totalImposto,
            totalImpostosDevidos,
            servicosDetalhados: servicosDetalhados.map((s) => ({
              codigo: s.codigo,
              descricao: s.descricao,
              valorBase: s.valorBase,
              aliquota: s.aliquota,
              impostos: s.impostos,
              valorDeducoes: s.valorDeducoes,
            })),
          },
        },
      };
    });
  }

  async findAll(
    {
      page = 1,
      pageSize = 10,
      search,
      dataInicio,
      dataFim,
      situacao,
      orderBy = 'dataEmissao',
      orderDirection = 'desc',
    }: FindAllNfseDto,
    usuario?: Usuario,
  ) {
    if (dataInicio && dataFim && new Date(dataInicio) > new Date(dataFim)) {
      throw new BadRequestException(
        'dataInicio não pode ser maior que dataFim',
      );
    }

    const skip = (page - 1) * pageSize;

    const where: Prisma.NotaFiscalWhereInput = {};

    if (usuario && usuario.role !== 'ADMIN' && usuario.role !== 'GESTOR') {
      if (!usuario.contribuinteId) {
        throw new BadRequestException(
          'Usuário não está associado a um contribuinte',
        );
      }
      where.contribuinteId = usuario.contribuinteId;
    }

    if (search) {
      const trimmedSearch = search.trim();
      if (trimmedSearch) {
        const searchTerms = trimmedSearch.split(/\s+/);
        where.OR = searchTerms.map((term) => ({
          contribuinte: {
            OR: [
              { nome: { contains: term, mode: 'insensitive' } },
              { cnpj_cpf: { contains: term, mode: 'insensitive' } },
            ],
          },
        }));
      }
    }

    if (dataInicio || dataFim) {
      where.dataEmissao = {};
      if (dataInicio) {
        const startDate = new Date(dataInicio);
        startDate.setHours(0, 0, 0, 0);
        where.dataEmissao.gte = startDate;
      }
      if (dataFim) {
        const endDate = new Date(dataFim);
        endDate.setHours(23, 59, 59, 999);
        where.dataEmissao.lte = endDate;
      }
    }

    if (situacao) {
      where.status = situacao;
    }

    const notasFiscais = await this.prisma.notaFiscal.findMany({
      where,
      skip,
      take: Number(pageSize),
      include: {
        contribuinte: {
          include: {
            Usuario: true,
          },
        },
        nfseDetalhes: true,
        NotaFiscalItemServico: true,
        tomador: true,
        servicos: {
          include: {
            impostos: true,
          },
        },
      },
      orderBy: {
        [orderBy]: orderDirection,
      },
    });

    const total = await this.prisma.notaFiscal.count({ where });

    const totalPages = Math.ceil(total / pageSize);

    return {
      data: notasFiscais,
      total,
      totalPages,
      currentPage: page,
      pageSize,
    };
  }

  async findAllNfseContribuinte(
    id: number,
    query: FindAllNfseDto,
    usuario: Usuario,
  ) {
    const {
      page,
      pageSize,
      search,
      dataInicio,
      dataFim,
      situacao,
      orderBy = 'dataEmissao',
      orderDirection = 'desc',
    } = query;

    await this.verificarContribuinte(usuario, id);

    if (dataInicio && dataFim && new Date(dataInicio) > new Date(dataFim)) {
      throw new BadRequestException(
        'dataInicio não pode ser maior que dataFim',
      );
    }

    const skip = (page - 1) * pageSize;

    const where: Prisma.NotaFiscalWhereInput = {};

    if (usuario && usuario.role !== 'ADMIN' && usuario.role !== 'GESTOR') {
      if (!usuario.contribuinteId) {
        throw new BadRequestException(
          'Usuário não está associado a um contribuinte',
        );
      }
      where.contribuinteId = usuario.contribuinteId;
    } else {
      where.contribuinteId = id; // Usa o ID da rota se for ADMIN ou GESTOR
    }

    // Pesquisar por nome do tomador, razão social, número e série da nota fiscal
    if (search) {
      const trimmedSearch = search.trim();
      if (trimmedSearch) {
        where.OR = [
          {
            tomador: {
              nome: { contains: trimmedSearch, mode: 'insensitive' },
            },
          },
          {
            tomador: {
              razaoSocial: { contains: trimmedSearch, mode: 'insensitive' },
            },
          },
          {
            numero: { contains: trimmedSearch, mode: 'insensitive' },
          },
          {
            serie: { contains: trimmedSearch, mode: 'insensitive' },
          },
        ];
      }
    }

    if (dataInicio || dataFim) {
      where.dataEmissao = {};
      if (dataInicio) {
        const startDate = new Date(dataInicio);
        startDate.setUTCHours(0, 0, 0, 0); // Usa UTC pra consistência
        where.dataEmissao.gte = startDate;
      }
      if (dataFim) {
        const endDate = new Date(dataFim);
        endDate.setUTCHours(23, 59, 59, 999); // Usa UTC pra consistência
        where.dataEmissao.lte = endDate;
      }
    }

    if (situacao) {
      where.status = situacao;
    }

    const notasFiscais = await this.prisma.notaFiscal.findMany({
      where,
      skip,
      take: Number(pageSize),
      include: {
        contribuinte: {
          include: {
            Usuario: true,
          },
        },
        nfseDetalhes: true,
        NotaFiscalItemServico: true,
        tomador: true,
        servicos: {
          include: {
            impostos: true,
          },
        },
      },
      orderBy: {
        [orderBy]: orderDirection,
      },
    });

    const total = await this.prisma.notaFiscal.count({ where });

    const totalPages = Math.ceil(total / pageSize);

    return {
      data: notasFiscais,
      total,
      totalPages,
      currentPage: page,
      pageSize,
    };
  }

  async findAllNfseContribuinteHistorico(
    contribuinteId: number,
    query: FindAllNfseHistoricoDto,
    usuario: Usuario,
  ): Promise<
    { date: string; notasEmitidas: number; notasCanceladas: number }[]
  > {
    // Verifica permissão do usuário
    if (
      usuario.role === 'CONTRIBUINTE' &&
      usuario.contribuinteId !== contribuinteId
    ) {
      throw new ForbiddenException(
        'Você não tem permissão para acessar este contribuinte',
      );
    }

    // Define o intervalo de tempo
    const days =
      query.timeRange === TimeRange.NINETY_DAYS
        ? 90
        : query.timeRange === TimeRange.THIRTY_DAYS
          ? 30
          : 7;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - (days - 1)); // Ajuste pra incluir o dia atual
    startDate.setHours(0, 0, 0, 0); // Zera o horário pra pegar o início do dia

    console.log('contribuinteId:', contribuinteId);
    console.log('startDate:', startDate.toISOString());
    console.log('timeRange:', query.timeRange);

    // Busca os dados agrupados por dia
    const rawResult = await this.prisma.$queryRaw<
      { date: string; notasEmitidas: string; notasCanceladas: string }[]
    >`
      SELECT 
        TO_CHAR("dataEmissao", 'YYYY-MM-DD') AS date,
        SUM(CASE WHEN "status" = 'EMITIDA' THEN 1 ELSE 0 END)::TEXT AS "notasEmitidas",
        SUM(CASE WHEN "status" = 'CANCELADA' THEN 1 ELSE 0 END)::TEXT AS "notasCanceladas"
      FROM "NotaFiscal"
      WHERE "contribuinteId" = ${contribuinteId}
        AND "dataEmissao" >= ${startDate}
      GROUP BY TO_CHAR("dataEmissao", 'YYYY-MM-DD')
      ORDER BY date ASC
    `;

    console.log('rawResult:', rawResult);

    // Formata os resultados
    const formattedResult = rawResult.map((item) => ({
      date: item.date,
      notasEmitidas: Number(item.notasEmitidas) || 0,
      notasCanceladas: Number(item.notasCanceladas) || 0,
    }));

    console.log('formattedResult:', formattedResult);

    // Preenche os dias faltantes
    const allDays = this.fillMissingDays(formattedResult, days);
    console.log('allDays:', allDays);

    return allDays;
  }

  async getNfseResumo(
    contribuinteId: number,
    query: { month?: number; year?: number },
    usuario: Usuario,
  ) {
    await this.verificarContribuinte(usuario, contribuinteId);

    if (
      usuario.role === 'CONTRIBUINTE' &&
      usuario.contribuinteId !== contribuinteId
    ) {
      throw new ForbiddenException(
        'Você não tem permissão para acessar este contribuinte',
      );
    }

    const today = new Date();
    const month =
      query.month &&
      !isNaN(query.month) &&
      query.month >= 1 &&
      query.month <= 12
        ? query.month - 1
        : today.getMonth();
    const year =
      query.year && !isNaN(query.year) && query.year >= 2000
        ? query.year
        : today.getFullYear();

    const startOfPeriod = new Date(year, month, 1);
    const endOfPeriod = new Date(year, month + 1, 0);
    endOfPeriod.setHours(23, 59, 59, 999); // Ajuste para incluir o dia inteiro
    const startOfLastPeriod = new Date(year, month - 1, 1);
    const endOfLastPeriod = new Date(year, month, 0);
    endOfLastPeriod.setHours(23, 59, 59, 999); // Ajuste no período anterior também

    const currentPeriod = await this.prisma.$queryRaw<
      {
        totalNotasEmitidas: string;
        totalEmReais: string;
        totalNotasCanceladas: string;
      }[]
    >`
      SELECT 
        SUM(CASE WHEN "status" = 'EMITIDA' THEN 1 ELSE 0 END)::TEXT AS "totalNotasEmitidas",
        SUM(CASE WHEN "status" = 'EMITIDA' THEN "valorTotal" ELSE 0 END)::TEXT AS "totalEmReais",
        SUM(CASE WHEN "status" = 'CANCELADA' THEN 1 ELSE 0 END)::TEXT AS "totalNotasCanceladas"
      FROM "NotaFiscal"
      WHERE "contribuinteId" = ${contribuinteId}
        AND "dataEmissao" >= ${startOfPeriod}
        AND "dataEmissao" <= ${endOfPeriod}
    `;

    const lastPeriod = await this.prisma.$queryRaw<
      {
        totalNotasEmitidas: string;
        totalEmReais: string;
        totalNotasCanceladas: string;
      }[]
    >`
      SELECT 
        SUM(CASE WHEN "status" = 'EMITIDA' THEN 1 ELSE 0 END)::TEXT AS "totalNotasEmitidas",
        SUM(CASE WHEN "status" = 'EMITIDA' THEN "valorTotal" ELSE 0 END)::TEXT AS "totalEmReais",
        SUM(CASE WHEN "status" = 'CANCELADA' THEN 1 ELSE 0 END)::TEXT AS "totalNotasCanceladas"
      FROM "NotaFiscal"
      WHERE "contribuinteId" = ${contribuinteId}
        AND "dataEmissao" >= ${startOfLastPeriod}
        AND "dataEmissao" <= ${endOfLastPeriod}
    `;

    const current = currentPeriod[0] || {
      totalNotasEmitidas: '0',
      totalEmReais: '0',
      totalNotasCanceladas: '0',
    };
    const last = lastPeriod[0] || {
      totalNotasEmitidas: '0',
      totalEmReais: '0',
      totalNotasCanceladas: '0',
    };

    const totalNotasEmitidas = Number(current.totalNotasEmitidas) || 0;
    const totalEmReais = Number(current.totalEmReais) || 0;
    const totalNotasCanceladas = Number(current.totalNotasCanceladas) || 0;

    const lastNotasEmitidas = Number(last.totalNotasEmitidas) || 0;
    const lastEmReais = Number(last.totalEmReais) || 0;
    const lastNotasCanceladas = Number(last.totalNotasCanceladas) || 0;

    return {
      totalNotasEmitidas,
      totalEmReais,
      totalNotasCanceladas,
      tendenciaNotasEmitidas: totalNotasEmitidas > lastNotasEmitidas ? 1 : -1,
      tendenciaValorTotal: totalEmReais > lastEmReais ? 1 : -1,
      tendenciaNotasCanceladas:
        totalNotasCanceladas > lastNotasCanceladas ? 1 : -1,
    };
  }

  async cancelNFSe(
    contribuinteId: number,
    chaveAcesso: string,
    usuario: Usuario,
  ) {
    // Verificar contribuinte
    await this.verificarContribuinte(usuario, contribuinteId);

    if (
      usuario.role === 'CONTRIBUINTE' &&
      usuario.contribuinteId !== contribuinteId
    ) {
      throw new ForbiddenException(
        'Você não tem permissão para acessar este contribuinte',
      );
    }

    // Buscar nota fiscal pela chave de acesso e contribuinteId
    const notafiscal = await this.prisma.notaFiscal.findFirst({
      where: {
        chaveAcesso,
        contribuinteId,
      },
    });

    if (!notafiscal) {
      throw new NotFoundException('NFS-e não encontrada');
    }

    if (notafiscal.status !== 'EMITIDA') {
      throw new BadRequestException(
        'Apenas notas emitidas podem ser canceladas',
      );
    }

    // Atualizar o status
    const updatedNotaFiscal = await this.prisma.notaFiscal.update({
      where: { id: notafiscal.id },
      data: {
        status: 'CANCELADA',
        updatedAt: new Date(),
      },
    });

    return { data: updatedNotaFiscal };
  }

  async findOne(id: number) {
    const notafiscal = await this.prisma.notaFiscal.findUnique({
      where: {
        id,
      },
      include: {
        contribuinte: true,
        tomador: true,
        servicos: {
          include: {
            impostos: true,
          },
        },
        nfseDetalhes: true,
      },
    });

    if (!notafiscal) {
      throw new NotFoundException('NFS-e não encontrada');
    }

    return {
      data: notafiscal,
    };
  }

  private fillMissingDays(
    data: { date: string; notasEmitidas: number; notasCanceladas: number }[],
    days: number,
  ): { date: string; notasEmitidas: number; notasCanceladas: number }[] {
    const result: {
      date: string;
      notasEmitidas: number;
      notasCanceladas: number;
    }[] = [];
    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - (days - 1));

    for (let i = 0; i < days; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);
      const dateStr = currentDate.toISOString().split('T')[0];
      const existing = data.find((item) => item.date === dateStr);

      result.push({
        date: dateStr,
        notasEmitidas: existing?.notasEmitidas ?? 0,
        notasCanceladas: existing?.notasCanceladas ?? 0,
      });
    }
    return result;
  }
}
