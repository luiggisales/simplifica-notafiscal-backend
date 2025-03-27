/* eslint-disable @typescript-eslint/no-unsafe-return */
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Role, Usuario } from '@prisma/client';
import { generateXmlNFSe } from 'src/models/utils/generate-xml-nfse';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateNotaFiscalServicoDto } from '../dto/servico/create-nfs-e.dto';
import { FindAllNfseDto } from '../dto/servico/find-all-nfs-e.dto';
import { NotaFiscalUtilsService } from '../nota-fiscal.-utils.service';

@Injectable()
export class NFSeService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notafiscalUtilsService: NotaFiscalUtilsService,
  ) {}

  private async verificarContribuinte(
    usuario: Usuario,
    contribuinteId: number,
  ) {
    // Verifica se o usuário tem permissão pra manipular o contribuinte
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
      // Valida o contribuinte
      const contribuinte = await this.verificarContribuinte(
        usuario,
        createNotaFiscalServicoDto.contribuinteId,
      );

      // Valida o tomador
      const tomador = await prisma.tomador.findUnique({
        where: { id: createNotaFiscalServicoDto.contribuinteId },
      });

      if (!tomador) {
        throw new NotFoundException('Tomador não encontrado.');
      }

      if (tomador.contribuinteId !== contribuinte.id) {
        throw new BadRequestException(
          'O tomador selecionado não pertence a este contribuinte.',
        );
      }

      // Gera o número e a série automaticamente
      const { numero, serie } =
        await this.notafiscalUtilsService.gerarNumeroESerie(
          contribuinte.id,
          'SERVICO',
        );

      // Valida os serviços permitidos
      for (const servico of createNotaFiscalServicoDto.servicos) {
        await this.notafiscalUtilsService.validarServico(
          contribuinte.id,
          servico.codigo,
        );
      }

      // Busca os serviços permitidos pra ajustar os valores padrão
      const servicosPermitidos =
        await this.notafiscalUtilsService.getServicosPermitidos(
          contribuinte.id,
        );

      // Ajusta os serviços com valores padrão
      createNotaFiscalServicoDto.servicos =
        createNotaFiscalServicoDto.servicos.map((servico) => {
          const servicoCnae = servicosPermitidos.find(
            (s) => s.codigoServico === servico.codigo,
          );
          if (!servicoCnae) {
            throw new BadRequestException(
              `Serviço ${servico.codigo} não encontrado nos permitidos.`,
            );
          }
          if (servico.valor <= 0) {
            throw new BadRequestException(
              `Valor do serviço ${servico.codigo} deve ser maior que zero.`,
            );
          }
          // Removemos a validação da alíquota aqui, já que o calcularImpostos vai sobrescrever
          return {
            ...servico,
            discriminacao: servico.discriminacao ?? servicoCnae.descricao,
            codigoTributacaoMunicipio:
              servico.codigoTributacaoMunicipio ?? servico.codigo,
            valorDeducoes: servico.valorDeducoes ?? 0,
          };
        });

      // Calcula o valor total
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

      // Calcula os impostos
      const faturamento = parseFloat(contribuinte.faturamento || '0');
      const tipoTomador = tomador.tipoPessoa;

      const { servicosDetalhados, totalImposto, totalImpostosDevidos } =
        await this.notafiscalUtilsService.calcularImpostos(
          createNotaFiscalServicoDto.contribuinteId,
          createNotaFiscalServicoDto.servicos.map((s) => ({
            codigo: s.codigo,
            discriminacao: s.discriminacao || '',
            valor: s.valor,
            codigoTributacaoMunicipio: s.codigoTributacaoMunicipio,
            valorDeducoes: s.valorDeducoes,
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

      // Gera a chave de acesso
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

      // Cria a nota fiscal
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

      // Gera o XML da NFS-e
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

      // Salva os detalhes da NFS-e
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
          nfseDetalhes, // Inclui os detalhes no retorno
          impostos: {
            totalImposto, // Total de impostos retidos
            totalImpostosDevidos, // Total de impostos devidos (inclui ISS)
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

    // Calcula o número de registros a pular (skip)
    const skip = (page - 1) * pageSize;

    // Monta as condições de filtro (where)
    const where: Prisma.NotaFiscalWhereInput = {};

    // Filtro por contribuinte logado (se não for ADMIN ou GESTOR)
    if (usuario && usuario.role !== 'ADMIN' && usuario.role !== 'GESTOR') {
      if (!usuario.contribuinteId) {
        throw new BadRequestException(
          'Usuário não está associado a um contribuinte',
        );
      }
      where.contribuinteId = usuario.contribuinteId;
    }

    // Filtro por search (busca no nome ou CNPJ/CPF do contribuinte)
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

    // Filtro por período (dataEmissao entre dataInicio e dataFim)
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

    // Filtro por situação
    if (situacao) {
      where.status = situacao;
    }

    // Busca os registros com paginação e filtros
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
}
