/* eslint-disable @typescript-eslint/no-unsafe-return */
import { InjectRedis } from '@nestjs-modules/ioredis';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  AlertaFaturamento,
  Prisma,
  Role,
  StatusAssinatura,
  Usuario,
} from '@prisma/client';
import Redis from 'ioredis';
import { EmailQueueService } from 'src/email-queue/email-queue.service';
import { generateXmlNFSe } from 'src/models/utils/generate-xml-nfse';
import { NotificacaoService } from 'src/notificacao/notificacao.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { UsuarioWithContribuinte } from 'src/types/usuario-with-contribuinte';
import { UploadService } from 'src/upload/upload.service';
import { LIMITES_REGIME_TRIBUTARIO } from '../data/limites-regime-tributario';
import { NotaFiscalUtilsService } from '../nota-fiscal-utils.service';
import { CreateNotaFiscalServicoDto } from './dto/servico/create-nfs-e.dto';
import { FindAllNfseDto } from './dto/servico/find-all-nfs-e.dto';
import {
  FindAllNfseHistoricoDto,
  TimeRange,
} from './dto/servico/find-all-nfse-historico.dto';

@Injectable()
export class NFSeService {
  private readonly logger = new Logger(NFSeService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notafiscalUtilsService: NotaFiscalUtilsService,
    private readonly emailQueueService: EmailQueueService,
    private readonly notificacaoService: NotificacaoService,
    private readonly configService: ConfigService,
    private readonly uploadService: UploadService,
    @InjectRedis() private readonly redis: Redis,
  ) {}

  private verificarUsuarioContribuinte(usuario: UsuarioWithContribuinte) {
    if (usuario.role !== Role.CONTRIBUINTE) {
      throw new BadRequestException('Apenas contribuintes podem emitir NFSe.');
    }

    if (!usuario.contribuinteId || !usuario.isContribuinteCadastroCompleto) {
      throw new BadRequestException(
        'Para emitir NFSe, o contribuinte precisa estar cadastrado.',
      );
    }

    // Verificação adicional: garantir que o contribuinte existe
    if (!usuario.contribuinte) {
      throw new BadRequestException(
        'Usuário não possui um contribuinte associado.',
      );
    }
  }

  private async verificarContribuinte(
    usuario: UsuarioWithContribuinte,
    contribuinteId: number,
  ) {
    const contribuinte = await this.prisma.contribuinte.findUnique({
      where: { id: contribuinteId },
      include: { municipio: true, Usuario: true },
    });

    if (!contribuinte) {
      throw new NotFoundException('Contribuinte não encontrado.');
    }

    // Verifica se o contribuinte pertence ao usuário autenticado
    if (contribuinte?.Usuario?.id !== usuario.id) {
      throw new BadRequestException(
        'Contribuinte não pertence ao usuário autenticado.',
      );
    }

    // Verifica se o contribuinte autenticado é o mesmo do usuário
    if (usuario.contribuinte && usuario.contribuinte.id !== contribuinte.id) {
      throw new BadRequestException(
        'Contribuinte não corresponde ao usuário autenticado.',
      );
    }

    return contribuinte;
  }

  async create(
    usuario: UsuarioWithContribuinte,
    createNotaFiscalServicoDto: CreateNotaFiscalServicoDto,
  ) {
    return await this.prisma.$transaction(async (prisma) => {
      this.verificarUsuarioContribuinte(usuario);

      const contribuinte = await this.verificarContribuinte(
        usuario,
        createNotaFiscalServicoDto.contribuinteId,
      );

      // Verificar o número de notas fiscais emitidas pelo contribuinte
      const numeroNotasEmitidas = await prisma.notaFiscal.count({
        where: {
          contribuinteId: contribuinte.id,
          status: 'EMITIDA', // Filtrar apenas notas emitidas
        },
      });

      // Limite de notas fiscais gratuitas
      if (
        numeroNotasEmitidas >=
        this.configService.get('ASAAS_LIMITE_GRATUITO_NOTAS')!
      ) {
        // Verificar se o contribuinte possui uma assinatura ativa
        const assinaturaAtiva = await prisma.assinatura.findFirst({
          where: {
            contribuinteId: contribuinte.id,
            status: StatusAssinatura.ACTIVE, // Certifique-se de que o status da assinatura está correto
          },
        });

        if (!assinaturaAtiva) {
          throw new BadRequestException(
            'Você atingiu o limite de 15 notas fiscais gratuitas. Para continuar emitindo, é necessário assinar o sistema.',
          );
        }
      }

      const tomador = await prisma.tomador.findUnique({
        where: { id: createNotaFiscalServicoDto.tomadorId },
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

      // Valida os serviços e busca as alíquotas
      const servicosComAliquota = await Promise.all(
        createNotaFiscalServicoDto.servicos.map(async (servico) => {
          const servicoPorMunicipio =
            await prisma.servicoPorMunicipio.findUnique({
              where: {
                municipioId_codigoServico: {
                  municipioId: contribuinte.codigo_municipio,
                  codigoServico: servico.codigo,
                },
              },
            });

          if (!servicoPorMunicipio) {
            throw new BadRequestException(
              `O serviço com código ${servico.codigo} não está disponível para o município do contribuinte.`,
            );
          }

          const servicoNacional = await prisma.servicoNacional.findUnique({
            where: { codigo: servico.codigo },
          });

          if (!servicoNacional && !servicoPorMunicipio.descricao) {
            throw new BadRequestException(
              `Descrição do serviço com código ${servico.codigo} não encontrada.`,
            );
          }

          return {
            ...servico,
            aliquota: servicoPorMunicipio.aliquota,
            servicoPorMunicipioId: servicoPorMunicipio.id,
            descricao:
              servicoNacional?.descricao || servicoPorMunicipio.descricao,
          };
        }),
      );

      const servicosAjustados = servicosComAliquota.map((servico) => {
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

      const valorTotal = servicosAjustados.reduce(
        (total, servico) =>
          total + (servico.valor - (servico.valorDeducoes || 0)),
        0,
      );
      if (valorTotal <= 0) {
        throw new BadRequestException(
          'Valor total da nota deve ser maior que zero após deduções.',
        );
      }

      // Recalcula o faturamento dos últimos 12 meses antes de adicionar a nova nota
      const faturamentoAtual = await this.resetFaturamento(
        contribuinte.id,
        false,
      );
      const novoFaturamento = faturamentoAtual + valorTotal;

      // Verifica o limite do regime tributário
      const limiteRegime =
        LIMITES_REGIME_TRIBUTARIO[contribuinte.regime_tributario];
      let alertaFaturamento: string | null = null;

      if (novoFaturamento > limiteRegime) {
        alertaFaturamento = `Atenção: O faturamento acumulado (R$ ${novoFaturamento.toFixed(2)}) ultrapassou o limite do ${contribuinte.regime_tributario} (R$ ${limiteRegime.toFixed(2)}). Entre em contato com seu contador para avaliar a possibilidade de reenquadramento.`;

        await prisma.alertaFaturamento.create({
          data: {
            contribuinteId: contribuinte.id,
            mensagem: alertaFaturamento,
            faturamento: novoFaturamento.toString(),
            dataAlerta: new Date(),
          },
        });

        await this.notificacaoService.criarNotificacao(
          contribuinte.id,
          'FATURAMENTO',
          alertaFaturamento,
        );

        const email = contribuinte.Usuario?.email;
        if (email) {
          await this.emailQueueService.addEmailJob({
            to: email,
            subject: `Alerta de Faturamento - Limite do ${contribuinte.regime_tributario} Ultrapassado`,
            template: './alerta-faturamento',
            context: {
              nome: contribuinte.nome,
              mensagem: alertaFaturamento,
              faturamentoAtual: novoFaturamento.toFixed(2),
              limiteSimplesNacional: limiteRegime.toFixed(2),
            },
          });
        }
      }

      const tipoTomador = tomador.tipo_pessoa;

      const { servicosDetalhados, totalImposto, totalImpostosDevidos } =
        await this.notafiscalUtilsService.calcularImpostos(
          servicosAjustados.map((s) => ({
            codigo: s.codigo,
            valor: s.valor,
            valorDeducoes: s.valorDeducoes,
            aliquota: s.aliquota,
          })),
          contribuinte.regime_tributario,
          faturamentoAtual,
          createNotaFiscalServicoDto.issRetido || false,
          createNotaFiscalServicoDto.pisRetido || false,
          createNotaFiscalServicoDto.cofinsRetido || false,
          createNotaFiscalServicoDto.irRetido || false,
          createNotaFiscalServicoDto.csllRetido || false,
          createNotaFiscalServicoDto.inssRetido || false,
          tipoTomador,
          contribuinte.tipo_recolhimento,
          contribuinte.codigo_municipio,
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
        ufs: contribuinte.uf ?? 'CE',
        anoMes: new Date().toISOString().slice(0, 7).replace('-', ''),
        cnpj: contribuinte.cnpj_cpf.replace(/[^\d]+/g, ''),
        modelo: '55',
        serie,
        numero,
        tipoEmissao: '1',
        tipoNotaFiscal: 'SERVICO',
      });

      const discriminacaoGeral: string =
        createNotaFiscalServicoDto.discriminacao ||
        servicosDetalhados
          .map((s: { descricao: string }) => s.descricao)
          .join('; ');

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
              servicoPorMunicipioId: servicosAjustados.find(
                (s) => s.codigo === servico.codigo,
              )!.servicoPorMunicipioId,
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
          contribuinte: { include: { municipio: true } },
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
            codigo_municipio: contribuinte.codigo_municipio,
            cep: contribuinte.cep || '',
            telefone_celular: contribuinte.telefone_celular || '',
            telefone_comercial: contribuinte.telefone_comercial || '',
            uf: contribuinte.uf || '',
            municipio: contribuinte.municipio,
            inscricao_municipal: contribuinte.inscricao_municipal || '',
            pis_pasep_nit: contribuinte.pis_pasep_nit || '',
            faturamento: contribuinte.faturamento || '',
            tipo_recolhimento: contribuinte.tipo_recolhimento,
            regime_tributario: contribuinte.regime_tributario,
            status: contribuinte.status,
            cnae: contribuinte.cnae,
            usuario: contribuinte.Usuario ?? ({} as any),
            ultimoResetFaturamento: contribuinte.ultimoResetFaturamento,
            asaasCustomerId: contribuinte.asaasCustomerId ?? '',
          },
          tomador: {
            tipo_pessoa: tomador.tipo_pessoa,
            cpf_cnpj: tomador.cpf_cnpj,
            razao_social: tomador.razao_social,
            nome: tomador.nome,
            endereco: tomador.endereco || '',
            numero: tomador.numero || '',
            bairro: tomador.bairro || '',
            codigoIbge: tomador.codigoIbge || '',
            cidade: tomador.cidade || '',
            estado: tomador.estado || '',
            cep: tomador.cep || '',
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
          'Erro ao gerar XML da NFS-e: ' + (error as Error).message,
        );
      }

      const nfseDetalhes = await prisma.nfseDetalhes.create({
        data: {
          codigoVerificacao,
          xml: xmlNFSe,
          notaFiscalId: notaFiscal.id,
        },
      });

      // Atualiza o faturamento do contribuinte
      await prisma.contribuinte.update({
        where: { id: contribuinte.id },
        data: { faturamento: novoFaturamento.toString() },
      });

      // Atualiza o faturamento anual para incluir o valor da nova nota
      const currentYear = new Date().getFullYear();
      const faturamentoAnual = await prisma.faturamentoAnual.findFirst({
        where: {
          contribuinteId: contribuinte.id,
          ano: currentYear,
        },
      });

      let novoFaturamentoAnual: number;
      if (faturamentoAnual) {
        const faturamentoAnualAtual = Number(faturamentoAnual.faturamento) || 0;
        novoFaturamentoAnual = faturamentoAnualAtual + valorTotal;

        await prisma.faturamentoAnual.update({
          where: { id: faturamentoAnual.id },
          data: { faturamento: novoFaturamentoAnual.toString() },
        });

        // Invalidar o cache do ano atual
        const cacheKeyAtual = `faturamento-anual:${contribuinte.id}:${currentYear}`;
        await this.redis.del(cacheKeyAtual);
      } else {
        // Se por algum motivo o registro não existir, cria um novo
        novoFaturamentoAnual = valorTotal;
        await prisma.faturamentoAnual.create({
          data: {
            contribuinteId: contribuinte.id,
            ano: currentYear,
            faturamento: valorTotal.toString(),
          },
        });
      }

      // Registra a alteração no histórico de faturamento
      await this.registrarAlteracaoFaturamento(
        contribuinte.id,
        'ADICAO',
        valorTotal,
        faturamentoAtual.toString(),
        novoFaturamento.toString(),
        `Emissão da nota fiscal de serviço com chave de acesso ${chaveAcesso}`,
      );

      // Envia o e-mail de notificação de emissão
      const email = usuario.email;
      if (email) {
        await this.emailQueueService.addEmailJob({
          to: email,
          subject: `Nota Fiscal Emitida - Chave de Acesso ${chaveAcesso}`,
          template: './nota-emitida',
          context: {
            nome: contribuinte.nome,
            chaveAcesso,
            valorNota: valorTotal.toFixed(2),
            novoFaturamento: novoFaturamento.toFixed(2),
            dataEmissao: notaFiscal.dataEmissao.toISOString().split('T')[0],
            tomadorNome: tomador.nome,
            frontendUrl: this.configService.get<string>('FRONTEND_URL'),
          },
        });
      }

      // Cria uma notificação no sistema
      await this.notificacaoService.criarNotificacao(
        contribuinte.id,
        'NOTA_EMITIDA',
        `Nota fiscal de serviço emitida com sucesso. Chave de acesso: ${chaveAcesso}. Novo faturamento acumulado: R$ ${novoFaturamento.toFixed(2)}.`,
      );

      return {
        message: 'Nota Fiscal de Serviço criada com sucesso.',
        data: {
          ...notaFiscal,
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
        faturamentoUltimos12Meses: novoFaturamento.toFixed(2),
        alertaFaturamento,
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
            municipio: true,
          },
        },
        nfseDetalhes: true,
        tomador: true, // Removemos a inclusão de municipio
        servicos: {
          include: {
            impostos: true,
            servicoPorMunicipio: true,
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
    contribuinteId: number,
    query: FindAllNfseDto,
    usuario: UsuarioWithContribuinte,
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

    await this.verificarContribuinte(usuario, contribuinteId);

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
      where.contribuinteId = contribuinteId;
    }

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
              razao_social: { contains: trimmedSearch, mode: 'insensitive' },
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
        startDate.setUTCHours(0, 0, 0, 0);
        where.dataEmissao.gte = startDate;
      }
      if (dataFim) {
        const endDate = new Date(dataFim);
        endDate.setUTCHours(23, 59, 59, 999);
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
            municipio: true,
          },
        },
        nfseDetalhes: true,
        tomador: true, // Removemos a inclusão de municipio
        servicos: {
          include: {
            impostos: true,
            servicoPorMunicipio: true,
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

  async findByChaveAcesso(
    contribuinteId: number,
    chaveAcesso: string,
    usuario: UsuarioWithContribuinte,
  ) {
    await this.verificarContribuinte(usuario, contribuinteId);

    // Validar chave de acesso
    const notafiscal = await this.prisma.notaFiscal.findFirst({
      where: {
        chaveAcesso,
        contribuinteId,
      },
      include: {
        contribuinte: {
          include: { municipio: true },
        },
        tomador: true,
        servicos: {
          include: {
            impostos: true,
            servicoPorMunicipio: true,
          },
        },
        nfseDetalhes: true,
      },
    });

    if (!notafiscal) {
      throw new ForbiddenException(
        'Você não tem permissão para visualizar nota fiscal de terceiros',
      );
    }

    let signedLogoUrl: string | null = null;
    if (notafiscal.contribuinte?.key_aws) {
      signedLogoUrl = await this.uploadService.getSignedUrl(
        notafiscal.contribuinte.key_aws,
      );
    }

    return {
      ...notafiscal,
      contribuinte: {
        ...notafiscal.contribuinte,
        logo: signedLogoUrl,
      },
    };
  }

  async findAllNfseContribuinteHistorico(
    contribuinteId: number,
    query: FindAllNfseHistoricoDto,
    usuario: Usuario,
  ): Promise<
    { date: string; notasEmitidas: number; notasCanceladas: number }[]
  > {
    if (
      usuario.role === 'CONTRIBUINTE' &&
      usuario.contribuinteId !== contribuinteId
    ) {
      throw new ForbiddenException(
        'Você não tem permissão para acessar este contribuinte',
      );
    }

    const days =
      query.timeRange === TimeRange.NINETY_DAYS
        ? 90
        : query.timeRange === TimeRange.THIRTY_DAYS
          ? 30
          : 7;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - (days - 1));
    startDate.setHours(0, 0, 0, 0);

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

    const formattedResult = rawResult.map((item) => ({
      date: item.date,
      notasEmitidas: Number(item.notasEmitidas) || 0,
      notasCanceladas: Number(item.notasCanceladas) || 0,
    }));

    const allDays = this.fillMissingDays(formattedResult, days);

    return allDays;
  }

  async getNfseResumo(
    contribuinteId: number,
    query: { month?: number; year?: number },
    usuario: UsuarioWithContribuinte,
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
    endOfPeriod.setHours(23, 59, 59, 999);
    const startOfLastPeriod = new Date(year, month - 1, 1);
    const endOfLastPeriod = new Date(year, month, 0);
    endOfLastPeriod.setHours(23, 59, 59, 999);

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
    usuario: UsuarioWithContribuinte,
  ) {
    return await this.prisma.$transaction(async (prisma) => {
      await this.verificarContribuinte(usuario, contribuinteId);

      if (
        usuario.role === 'CONTRIBUINTE' &&
        usuario.contribuinteId !== contribuinteId
      ) {
        throw new ForbiddenException(
          'Você não tem permissão para acessar este contribuinte',
        );
      }

      const notafiscal = await prisma.notaFiscal.findFirst({
        where: {
          chaveAcesso,
          contribuinteId,
        },
        include: {
          contribuinte: { include: { municipio: true } },
          tomador: true,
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

      // Obtém o valor da nota a ser subtraído
      const valorNota = Number(notafiscal.valorTotal) || 0;
      if (valorNota <= 0) {
        throw new BadRequestException(
          'O valor da nota é inválido para cancelamento',
        );
      }

      // Obtém o ano da emissão da nota
      const anoNota = new Date(notafiscal.dataEmissao).getFullYear();

      // Busca o faturamento atual do contribuinte
      const contribuinte = await prisma.contribuinte.findUnique({
        where: { id: contribuinteId },
      });

      if (!contribuinte) {
        throw new NotFoundException('Contribuinte não encontrado');
      }

      const faturamentoAtualContribuinte =
        Number(contribuinte.faturamento) || 0;
      const novoFaturamentoContribuinte = Math.max(
        faturamentoAtualContribuinte - valorNota,
        0,
      ); // Garante que o faturamento não fique negativo

      // Busca o faturamento anual para o ano da nota
      const faturamentoAnual = await prisma.faturamentoAnual.findFirst({
        where: {
          contribuinteId,
          ano: anoNota,
        },
      });

      if (!faturamentoAnual) {
        throw new BadRequestException(
          `Registro de faturamento anual para o ano ${anoNota} não encontrado`,
        );
      }

      const faturamentoAtualAnual = Number(faturamentoAnual.faturamento) || 0;
      const novoFaturamentoAnual = Math.max(
        faturamentoAtualAnual - valorNota,
        0,
      ); // Garante que o faturamento anual não fique negativo

      // Atualiza a nota fiscal para o status CANCELADA
      const updatedNotaFiscal = await prisma.notaFiscal.update({
        where: { id: notafiscal.id },
        data: {
          status: 'CANCELADA',
          updatedAt: new Date(),
        },
        include: {
          contribuinte: { include: { municipio: true } },
          tomador: true,
        },
      });

      // Atualiza o faturamento do contribuinte
      await prisma.contribuinte.update({
        where: { id: contribuinteId },
        data: {
          faturamento: novoFaturamentoContribuinte.toString(),
        },
      });

      // Atualiza o faturamento anual
      await prisma.faturamentoAnual.update({
        where: { id: faturamentoAnual.id },
        data: {
          faturamento: novoFaturamentoAnual.toString(),
        },
      });

      // Registra a alteração no histórico de faturamento
      await this.registrarAlteracaoFaturamento(
        contribuinte.id,
        'CANCELAMENTO',
        valorNota,
        faturamentoAtualContribuinte.toString(),
        novoFaturamentoContribuinte.toString(),
        `Cancelamento da nota fiscal com chave de acesso ${chaveAcesso}`,
      );

      // Envia o e-mail de notificação
      const email = usuario.email;
      if (email) {
        await this.emailQueueService.addEmailJob({
          to: email,
          subject: `Nota Fiscal Cancelada - Chave de Acesso ${chaveAcesso}`,
          template: './nota-cancelada',
          context: {
            nome: contribuinte.nome,
            chaveAcesso,
            valorNota: valorNota.toFixed(2),
            novoFaturamento: novoFaturamentoContribuinte.toFixed(2),
          },
        });

        await this.notificacaoService.criarNotificacao(
          contribuinteId,
          'NOTA_CANCELADA',
          `Nota fiscal com chave de acesso ${chaveAcesso} foi cancelada. Novo faturamento: R$ ${novoFaturamentoContribuinte.toFixed(2)}.`,
        );
      }

      // Invalidar o cache do ano da nota
      const cacheKey = `faturamento-anual:${contribuinteId}:${anoNota}`;
      await this.redis.del(cacheKey);

      return { data: updatedNotaFiscal };
    });
  }

  async findOne(id: number) {
    const notafiscal = await this.prisma.notaFiscal.findUnique({
      where: {
        id,
      },
      include: {
        contribuinte: {
          include: { municipio: true },
        },
        tomador: true, // Removemos a inclusão de municipio
        servicos: {
          include: {
            impostos: true,
            servicoPorMunicipio: true,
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

  async getAlertasFaturamento(
    contribuinteId: number,
    usuario: UsuarioWithContribuinte,
    page: number = 1,
    limit: number = 10,
  ): Promise<{ alertas: AlertaFaturamento[]; total: number }> {
    await this.verificarContribuinte(usuario, contribuinteId);

    const cacheKey = `alertas-faturamento:${contribuinteId}:${page}:${limit}`;
    let cachedResult: string | null = null;

    try {
      cachedResult = await this.redis.get(cacheKey);
      if (cachedResult) {
        this.logger.log(`Cache hit for ${cacheKey}`);
        return JSON.parse(cachedResult);
      }
    } catch (error) {
      this.logger.error(`Failed to fetch from Redis: ${error.message}`);
    }

    this.logger.log(`Cache miss for ${cacheKey}`);

    const skip = (page - 1) * limit;

    // Busca os alertas com paginação
    const [alertas, total] = await Promise.all([
      this.prisma.alertaFaturamento.findMany({
        where: { contribuinteId },
        orderBy: { dataAlerta: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.alertaFaturamento.count({
        where: { contribuinteId },
      }),
    ]);

    const result = { alertas, total };

    try {
      await this.redis.set(cacheKey, JSON.stringify(result), 'EX', 3600);
      this.logger.log(`Cache set for ${cacheKey}`);
    } catch (error) {
      this.logger.error(`Failed to set cache in Redis: ${error.message}`);
    }

    return result;
  }

  async marcarAlertaFaturamentoLido(
    alertaId: number,
    usuario: UsuarioWithContribuinte,
  ) {
    const alerta = await this.prisma.alertaFaturamento.findUnique({
      where: { id: alertaId },
    });

    if (!alerta) {
      throw new NotFoundException('Alerta não encontrado.');
    }

    await this.verificarContribuinte(usuario, alerta.contribuinteId);

    if (alerta.lido) {
      return { message: 'Alerta já foi marcado como lido.' };
    }

    await this.prisma.alertaFaturamento.update({
      where: { id: alertaId },
      data: { lido: true },
    });

    // Invalida todas as chaves de cache relacionadas a alertas-faturamento do contribuinte
    const cachePattern = `alertas-faturamento:${alerta.contribuinteId}:*`;
    try {
      const keys = await this.redis.keys(cachePattern);
      if (keys.length > 0) {
        await this.redis.del(...keys);
        this.logger.log(`Cache deleted for pattern ${cachePattern}`);
      }
    } catch (error) {
      this.logger.error(
        `Failed to delete cache for pattern ${cachePattern}: ${error.message}`,
      );
    }

    return { message: 'Alerta marcado como lido com sucesso.' };
  }
  // Método para obter o faturamento inicial (chamado ao carregar a tela no front-end)
  async getFaturamentoUltimos12Meses(
    contribuinteId: number,
    usuario: UsuarioWithContribuinte,
  ) {
    await this.verificarContribuinte(usuario, contribuinteId);

    // Recalcula o faturamento dos últimos 12 meses e atualiza a coluna faturamento
    const faturamento = await this.resetFaturamento(contribuinteId);

    const contribuinte = await this.prisma.contribuinte.findUnique({
      where: { id: contribuinteId },
    });

    if (!contribuinte) {
      throw new NotFoundException('Contribuinte não encontrado.');
    }

    const limiteRegime =
      LIMITES_REGIME_TRIBUTARIO[contribuinte.regime_tributario];
    let alertaFaturamento: string | null = null;

    if (faturamento > limiteRegime) {
      alertaFaturamento = `Atenção: O faturamento acumulado (R$ ${faturamento.toFixed(2)}) ultrapassou o limite do ${contribuinte.regime_tributario} (R$ ${limiteRegime.toFixed(2)}). Entre em contato com seu contador para avaliar a possibilidade de reenquadramento.`;

      // Enviar notificação em tempo real
      await this.notificacaoService.criarNotificacao(
        contribuinteId,
        'FATURAMENTO',
        alertaFaturamento,
      );
    }

    return {
      faturamentoUltimos12Meses: faturamento.toFixed(2),
      alertaFaturamento,
    };
  }

  async getFaturamentoAnual(
    contribuinteId: number,
    usuario: UsuarioWithContribuinte,
    ano: number,
  ) {
    await this.verificarContribuinte(usuario, contribuinteId);

    // Chave única para o cache
    const cacheKey = `faturamento-anual:${contribuinteId}:${ano}`;

    // Tenta buscar o resultado do cache
    const cachedFaturamento = await this.redis.get(cacheKey);
    if (cachedFaturamento) {
      return JSON.parse(cachedFaturamento);
    }

    // Validação do ano
    const anoAtual = new Date().getFullYear();
    if (ano < 2000 || ano > anoAtual + 1) {
      throw new BadRequestException(
        `O ano deve estar entre 2000 e ${anoAtual + 1}.`,
      );
    }

    // Busca o faturamento no banco de dados
    let faturamentoAnual = await this.prisma.faturamentoAnual.findFirst({
      where: {
        contribuinteId,
        ano,
      },
    });

    // Se não houver registro, calcula o faturamento com base nas notas fiscais
    if (!faturamentoAnual) {
      const dataInicio = new Date(ano, 0, 1); // 1º de janeiro do ano
      const dataFim = new Date(ano, 11, 31, 23, 59, 59, 999); // 31 de dezembro do ano

      const notasFiscais = await this.prisma.notaFiscal.findMany({
        where: {
          contribuinteId,
          dataEmissao: {
            gte: dataInicio,
            lte: dataFim,
          },
          status: 'EMITIDA', // Considerar apenas notas emitidas
        },
      });

      const faturamentoCalculado = notasFiscais.reduce(
        (total, nota) => total + parseFloat(nota.valorTotal.toString()),
        0,
      );

      // Salva o faturamento calculado na tabela FaturamentoAnual
      faturamentoAnual = await this.prisma.faturamentoAnual.create({
        data: {
          contribuinteId,
          ano,
          faturamento: faturamentoCalculado.toString(),
        },
      });
    }

    // Monta a resposta
    const response = {
      faturamento: faturamentoAnual
        ? {
            id: faturamentoAnual.id,
            contribuinteId: faturamentoAnual.contribuinteId,
            ano: faturamentoAnual.ano,
            faturamento: parseFloat(faturamentoAnual.faturamento).toFixed(2),
            createdAt: faturamentoAnual.createdAt.toISOString(),
            updatedAt: faturamentoAnual.updatedAt.toISOString(),
          }
        : null,
    };

    // Armazena o resultado no cache por 1 hora (3600 segundos)
    await this.redis.set(cacheKey, JSON.stringify(response), 'EX', 3600);

    return response;
  }

  async resetFaturamento(
    contribuinteId: number,
    registrarHistorico: boolean = true,
  ): Promise<number> {
    const contribuinte = await this.prisma.contribuinte.findUnique({
      where: { id: contribuinteId },
    });

    if (!contribuinte) {
      throw new NotFoundException('Contribuinte não encontrado.');
    }

    const hoje = new Date();
    const anoAtual = hoje.getFullYear();
    const dataInicio = new Date();
    dataInicio.setFullYear(dataInicio.getFullYear() - 1);

    // Busca todas as notas fiscais dos últimos 12 meses
    const notasFiscais = await this.prisma.notaFiscal.findMany({
      where: {
        contribuinteId,
        dataEmissao: {
          gte: dataInicio,
        },
        status: 'EMITIDA', // Considera apenas notas emitidas
      },
    });

    // Calcula o faturamento acumulado dos últimos 12 meses
    const faturamentoAcumulado = notasFiscais.reduce((total, nota) => {
      const valor = Number(nota.valorTotal) || 0; // Garante que o valor seja um número válido
      return total + valor;
    }, 0);

    // Calcula o faturamento do ano atual (notas emitidas em 2025)
    const notasAnoAtual = notasFiscais.filter(
      (nota) => new Date(nota.dataEmissao).getFullYear() === anoAtual,
    );
    const faturamentoAnoAtual = notasAnoAtual.reduce((total, nota) => {
      const valor = Number(nota.valorTotal) || 0;
      return total + valor;
    }, 0);

    // Verifica se existe um registro na tabela faturamentoAnual para o ano atual
    let faturamentoAnual = await this.prisma.faturamentoAnual.findFirst({
      where: {
        contribuinteId,
        ano: anoAtual,
      },
    });

    // Se não existir, cria um novo registro
    if (!faturamentoAnual) {
      faturamentoAnual = await this.prisma.faturamentoAnual.create({
        data: {
          contribuinteId,
          ano: anoAtual,
          faturamento: faturamentoAnoAtual.toString(),
        },
      });
    } else {
      // Se existir, atualiza o faturamento do ano atual
      await this.prisma.faturamentoAnual.update({
        where: { id: faturamentoAnual.id },
        data: { faturamento: faturamentoAnoAtual.toString() },
      });
    }

    // Verifica se é necessário criar um registro para o ano anterior
    const ultimoReset = contribuinte.ultimoResetFaturamento;
    const faturamentoAnterior =
      parseFloat(contribuinte.faturamento || '0') || 0;

    if (faturamentoAnterior > 0 && (!ultimoReset || ultimoReset < dataInicio)) {
      const anoAnterior = anoAtual - 1;
      const faturamentoAnualAnterior =
        await this.prisma.faturamentoAnual.findFirst({
          where: {
            contribuinteId,
            ano: anoAnterior,
          },
        });

      if (!faturamentoAnualAnterior) {
        await this.prisma.faturamentoAnual.create({
          data: {
            contribuinteId,
            ano: anoAnterior,
            faturamento: faturamentoAnterior.toString(),
          },
        });

        // Invalidar o cache do ano anterior
        const cacheKey = `faturamento-anual:${contribuinteId}:${anoAnterior}`;
        await this.redis.del(cacheKey);
      }
    }

    // Registra a alteração no histórico, se necessário
    if (registrarHistorico && faturamentoAnterior !== faturamentoAcumulado) {
      const tipo =
        faturamentoAcumulado > faturamentoAnterior ? 'ADICAO' : 'SUBTRACAO';
      const valorAlteracao = Math.abs(
        faturamentoAcumulado - faturamentoAnterior,
      );

      await this.prisma.faturamentoHistorico.create({
        data: {
          contribuinteId,
          tipo,
          valor: valorAlteracao,
          faturamentoAnterior: faturamentoAnterior.toString(),
          faturamentoNovo: faturamentoAcumulado.toString(),
          descricao: `Recálculo do faturamento acumulado dos últimos 12 meses`,
          dataAlteracao: new Date(),
        },
      });
    }

    // Atualiza o contribuinte com o novo faturamento acumulado e a data do último reset
    await this.prisma.contribuinte.update({
      where: { id: contribuinteId },
      data: {
        faturamento: faturamentoAcumulado.toString(),
        ultimoResetFaturamento: new Date(),
      },
    });

    // Invalidar o cache do ano atual
    const cacheKeyAtual = `faturamento-anual:${contribuinteId}:${anoAtual}`;
    await this.redis.del(cacheKeyAtual);

    return faturamentoAcumulado;
  }

  async registrarAlteracaoFaturamento(
    contribuinteId: number,
    tipo: string,
    valor: number,
    faturamentoAnterior: string,
    faturamentoNovo: string,
    descricao: string,
  ) {
    await this.prisma.faturamentoHistorico.create({
      data: {
        contribuinteId,
        tipo,
        valor,
        faturamentoAnterior,
        faturamentoNovo,
        descricao,
        dataAlteracao: new Date(),
      },
    });
  }

  async updateFaturamentoAnual(contribuinteId: number, valorAdicional: number) {
    const currentYear = new Date().getFullYear();
    const faturamentoAnual = await this.prisma.faturamentoAnual.findFirst({
      where: {
        contribuinteId,
        ano: currentYear,
      },
    });

    if (faturamentoAnual) {
      const faturamentoAnualAtual = Number(faturamentoAnual.faturamento) || 0;
      const novoFaturamentoAnual = faturamentoAnualAtual + valorAdicional;

      await this.prisma.faturamentoAnual.update({
        where: { id: faturamentoAnual.id },
        data: { faturamento: novoFaturamentoAnual.toString() },
      });

      // Invalidar o cache do ano atual
      const cacheKey = `faturamento-anual:${contribuinteId}:${currentYear}`;
      await this.redis.del(cacheKey);
    } else {
      await this.prisma.faturamentoAnual.create({
        data: {
          contribuinteId,
          ano: currentYear,
          faturamento: valorAdicional.toString(),
        },
      });
    }
  }

  // Para administradores ajustarem o faturamento manualmente de contribuintes.
  async updateFaturamentoManual(
    contribuinteId: number,
    novoFaturamento: number,
  ) {
    return await this.prisma.$transaction(async (prisma) => {
      const contribuinte = await prisma.contribuinte.findUnique({
        where: { id: contribuinteId },
      });

      if (!contribuinte) {
        throw new NotFoundException('Contribuinte não encontrado.');
      }

      const faturamentoAnterior = Number(contribuinte.faturamento) || 0;
      const valorAlteracao = Math.abs(novoFaturamento - faturamentoAnterior);
      const tipo =
        novoFaturamento > faturamentoAnterior ? 'ADICAO' : 'SUBTRACAO';

      // Atualiza o faturamento do contribuinte
      await prisma.contribuinte.update({
        where: { id: contribuinteId },
        data: { faturamento: novoFaturamento.toString() },
      });

      // Atualiza o faturamento anual
      const currentYear = new Date().getFullYear();
      const faturamentoAnual = await prisma.faturamentoAnual.findFirst({
        where: {
          contribuinteId,
          ano: currentYear,
        },
      });

      if (faturamentoAnual) {
        await prisma.faturamentoAnual.update({
          where: { id: faturamentoAnual.id },
          data: { faturamento: novoFaturamento.toString() },
        });

        // Invalidar o cache do ano atual
        const cacheKey = `faturamento-anual:${contribuinteId}:${currentYear}`;
        await this.redis.del(cacheKey);
      }

      // Registra a alteração no histórico
      await prisma.faturamentoHistorico.create({
        data: {
          contribuinteId,
          tipo,
          valor: valorAlteracao,
          faturamentoAnterior: faturamentoAnterior.toString(),
          faturamentoNovo: novoFaturamento.toString(),
          descricao: `Ajuste manual do faturamento pelo administrador`,
          dataAlteracao: new Date(),
        },
      });

      return { message: 'Faturamento atualizado com sucesso.' };
    });
  }
}
