import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  Prisma,
  RegimeTributario,
  StatusAssinatura,
  TipoNotaFiscal,
  TipoRecolhimento,
  Usuario,
} from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { UsuarioWithContribuinte } from 'src/types/usuario-with-contribuinte';
import { FAIXAS_SIMPLES_NACIONAL } from './data/faixas-simples-nacional';
import { SERVICOS_COM_RETENCAO_INSS } from './data/servicos-retencao-inss';

export interface ImpostosDetalhados {
  valorIss: number;
  valorIssDevido: number;
  valorPis: number;
  valorPisDevido: number;
  valorCofins: number;
  valorCofinsDevido: number;
  valorInss: number;
  valorIr: number;
  valorIrDevido: number;
  valorCsll: number;
  valorCsllDevido: number;
  valorLiquido: number;
}

export interface ServicoDetalhado {
  codigo: string;
  descricao: string;
  valorBase: number;
  codigoTributacaoMunicipio: string;
  aliquota: number;
  impostos: ImpostosDetalhados;
  valorDeducoes: number;
}

export interface ServicoParcial {
  codigo: string;
  valor: number;
  codigoTributacaoMunicipio?: string;
  valorDeducoes?: number;
  aliquota?: number;
}

@Injectable()
export class NotaFiscalUtilsService {
  private readonly logger = new Logger(NotaFiscalUtilsService.name);
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Busca os serviços permitidos para o município do contribuinte logado.
   * @param usuario - Usuário logado.
   * @param search - Termo de busca opcional para filtrar serviços.
   * @returns Lista de serviços permitidos.
   */
  async getServicosPermitidos(usuario: Usuario, search?: string) {
    if (!usuario.contribuinteId) {
      throw new BadRequestException(
        'Usuário não está associado a um contribuinte',
      );
    }

    const contribuinte = await this.prisma.contribuinte.findUnique({
      where: { id: usuario.contribuinteId },
      select: { codigo_municipio: true },
    });

    if (!contribuinte || !contribuinte.codigo_municipio) {
      throw new BadRequestException(
        'Contribuinte não está associado a um município',
      );
    }

    const where: Prisma.ServicoPorMunicipioWhereInput = {
      municipioId: contribuinte.codigo_municipio,
    };

    if (search) {
      const searchTerm = search.trim();
      if (searchTerm) {
        where.OR = [
          { codigoServico: { contains: searchTerm, mode: 'insensitive' } },
          { descricao: { contains: searchTerm, mode: 'insensitive' } },
        ];
      }
    }

    const servicos = await this.prisma.servicoPorMunicipio.findMany({
      where,
      include: {
        municipio: true,
        // Incluímos a relação com ServicoNacional para obter a descrição oficial
        servicos: {
          include: {
            servicoPorMunicipio: {
              include: {
                municipio: true,
              },
            },
          },
        },
      },
      orderBy: { codigoServico: 'asc' },
    });

    // Mapeamos os serviços para incluir informações adicionais
    const servicosFormatados = await Promise.all(
      servicos.map(async (servico) => {
        // Buscamos a descrição oficial em ServicoNacional
        const servicoNacional = await this.prisma.servicoNacional.findUnique({
          where: { codigo: servico.codigoServico },
        });

        return {
          id: servico.id,
          codigo: servico.codigoServico,
          descricao: servicoNacional?.descricao || servico.descricao, // Priorizamos a descrição de ServicoNacional
          aliquota: servico.aliquota,
          isNacional: servico.isNacional,
          municipio: servico.municipio.nome,
        };
      }),
    );

    return servicosFormatados;
  }

  /**
   * Valida se o serviço existe para o município do contribuinte.
   * @param codigoServico - Código do serviço a ser validado.
   * @param municipioId - ID do município do contribuinte.
   */
  async validarServico(
    codigoServico: string,
    municipioId: number,
  ): Promise<void> {
    const servicoValido = await this.prisma.servicoPorMunicipio.findUnique({
      where: {
        municipioId_codigoServico: {
          municipioId,
          codigoServico,
        },
      },
    });

    if (!servicoValido) {
      throw new BadRequestException(
        `O serviço com código ${codigoServico} não está disponível para o município.`,
      );
    }
  }

  /**
   * Gera o número e a série da nota fiscal.
   * @param contribuinteId - ID do contribuinte.
   * @param tipoNotaFiscal - Tipo da nota fiscal ('SERVICO' ou 'PRODUTO').
   * @returns Objeto com número e série gerados.
   */
  async gerarNumeroESerie(contribuinteId: number, tipoNotaFiscal: string) {
    const prefixoSerie = tipoNotaFiscal === 'SERVICO' ? 'NFS' : 'NF';

    const ultimaNota = await this.prisma.notaFiscal.findFirst({
      where: {
        contribuinteId,
        tipo: tipoNotaFiscal as TipoNotaFiscal,
      },
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        numero: true,
        serie: true,
      },
    });

    let numero: string;
    let serie: string;

    if (ultimaNota) {
      const ultimoNumero = parseInt(ultimaNota.numero, 10);
      numero = (ultimoNumero + 1).toString().padStart(9, '0');

      const match = ultimaNota.serie.match(/^NFS(\d+)$/);
      if (match) {
        const sufixoSerie = parseInt(match[1], 10);
        if (ultimoNumero >= 999999999) {
          serie = `${prefixoSerie}${(sufixoSerie + 1).toString().padStart(3, '0')}`;
          numero = '000000001';
        } else {
          serie = ultimaNota.serie;
        }
      } else {
        serie = `${prefixoSerie}001`;
      }
    } else {
      numero = '000000001';
      serie = `${prefixoSerie}001`;
    }

    const notaExistente = await this.prisma.notaFiscal.findFirst({
      where: {
        numero,
        serie,
        contribuinteId,
      },
    });

    if (notaExistente) {
      throw new BadRequestException('Combinação de número e série já existe.');
    }

    return { numero, serie };
  }

  /**
   * Calcula o dígito verificador (DV) da chave de acesso.
   * @param chaveParcial - Chave parcial sem o DV.
   * @returns Dígito verificador calculado.
   */
  calcularDV(chaveParcial: string): number {
    const pesos = Array(43)
      .fill(0)
      .map((_, i) => (i % 8) + 2);
    let soma = 0;
    for (let i = 0; i < chaveParcial.length; i++) {
      const digito = parseInt(chaveParcial.charAt(i), 10);
      if (isNaN(digito)) {
        continue;
      }
      soma += digito * pesos[i];
    }
    const resto = soma % 11;
    const dv = resto === 0 || resto === 1 ? 0 : 11 - resto;
    return dv;
  }

  /**
   * Gera a chave de acesso da nota fiscal.
   * @param params - Parâmetros para geração da chave.
   * @returns Chave de acesso completa.
   */
  gerarChaveAcesso({
    ufs,
    anoMes,
    cnpj,
    modelo,
    serie,
    numero,
    tipoEmissao,
    tipoNotaFiscal,
  }: {
    ufs: string;
    anoMes: string;
    cnpj: string;
    modelo: string;
    serie: string;
    numero: string;
    tipoEmissao: string;
    tipoNotaFiscal: string;
  }): string {
    const numeroPadded = numero.padStart(9, '0');
    const seriePadded = serie.padEnd(3, '0');
    let chaveParcial = `${ufs}${anoMes}${cnpj}${modelo}${seriePadded}${numeroPadded}${tipoEmissao}`;
    if (tipoNotaFiscal === 'SERVICO') {
      chaveParcial = chaveParcial.padEnd(43, '0');
    }
    const dv = this.calcularDV(chaveParcial);
    return `${chaveParcial}${dv}`;
  }

  /**
   * Gera um código de verificação aleatório.
   * @returns Código de verificação gerado.
   */
  gerarCodigoVerificacao() {
    return Math.random().toString(36).substring(2, 10).toUpperCase();
  }

  /**
   * Determina a alíquota efetiva do Simples Nacional com base no faturamento.
   * @param faturamento - Faturamento do contribuinte.
   * @returns Alíquota efetiva.
   */
  private determinarAliquotaSimplesNacional(faturamento: number): number {
    const faixa = FAIXAS_SIMPLES_NACIONAL.find(
      (f) => faturamento >= f.min && faturamento <= f.max,
    );
    return faixa ? faixa.aliquota : 0;
  }

  private determinarProporcoesSimplesNacional(faturamento: number): {
    proporcaoIss: number;
    proporcaoFederais: number;
  } {
    if (faturamento <= 180000.0) {
      return { proporcaoIss: 0.5, proporcaoFederais: 0.5 }; // 1ª faixa
    } else if (faturamento <= 360000.0) {
      return { proporcaoIss: 0.48, proporcaoFederais: 0.52 }; // 2ª faixa
    } else if (faturamento <= 720000.0) {
      return { proporcaoIss: 0.46, proporcaoFederais: 0.54 }; // 3ª faixa
    } else if (faturamento <= 1800000.0) {
      return { proporcaoIss: 0.44, proporcaoFederais: 0.56 }; // 4ª faixa
    } else if (faturamento <= 3600000.0) {
      return { proporcaoIss: 0.42, proporcaoFederais: 0.58 }; // 5ª faixa
    } else {
      return { proporcaoIss: 0.4, proporcaoFederais: 0.6 }; // 6ª faixa
    }
  }

  /**
   * Calcula os impostos da nota fiscal com base nos serviços e no regime tributário.
   * @param servicos - Lista de serviços da nota fiscal.
   * @param regimeTributario - Regime tributário do contribuinte.
   * @param faturamento - Faturamento do contribuinte.
   * @param issRetido - Se o ISS é retido.
   * @param pisRetido - Se o PIS é retido.
   * @param cofinsRetido - Se o COFINS é retido.
   * @param irRetido - Se o IR é retido.
   * @param csllRetido - Se o CSLL é retido.
   * @param inssRetido - Se o INSS é retido.
   * @param tipoTomador - Tipo do tomador (FISICA ou JURIDICA).
   * @param tipoRecolhimento - Tipo de recolhimento do contribuinte.
   * @returns Detalhes dos serviços com impostos calculados, total de impostos e total devido.
   */
  async calcularImpostos(
    servicos: ServicoParcial[],
    regimeTributario: RegimeTributario,
    faturamento: number,
    issRetido: boolean = false,
    pisRetido: boolean = false,
    cofinsRetido: boolean = false,
    irRetido: boolean = false,
    csllRetido: boolean = false,
    inssRetido: boolean = false,
    tipoTomador: 'FISICA' | 'JURIDICA' = 'JURIDICA',
    tipoRecolhimento: TipoRecolhimento = 'EMPRESA',
    municipioId: number,
  ): Promise<{
    servicosDetalhados: ServicoDetalhado[];
    totalImposto: number;
    totalImpostosDevidos: number;
  }> {
    // Valida os serviços para o município
    for (const servico of servicos) {
      await this.validarServico(servico.codigo, municipioId);
    }

    let totalImposto = 0;
    let totalImpostosDevidos = 0;

    const aliquotasFederais = {
      PIS: 0.65, // 0.65%
      COFINS: 3.0, // 3%
      INSS: 11.0, // 11%
      IRPJ: 1.5, // 1.5%
      CSLL: 1.0, // 1%
    };

    const servicosDetalhados: ServicoDetalhado[] = await Promise.all(
      servicos.map(async (servico) => {
        const baseCalculo = servico.valor - (servico.valorDeducoes || 0);
        if (baseCalculo <= 0) {
          throw new BadRequestException(
            `Valor base do serviço ${servico.codigo} deve ser maior que zero após deduções.`,
          );
        }

        // Busca o serviço na tabela ServicoPorMunicipio para obter a alíquota
        const servicoPorMunicipio =
          await this.prisma.servicoPorMunicipio.findUnique({
            where: {
              municipioId_codigoServico: {
                municipioId,
                codigoServico: servico.codigo,
              },
            },
          });

        if (!servicoPorMunicipio) {
          throw new BadRequestException(
            `Serviço com código ${servico.codigo} não encontrado para o município.`,
          );
        }

        // Busca a descrição oficial em ServicoNacional
        const servicoNacional = await this.prisma.servicoNacional.findUnique({
          where: { codigo: servico.codigo },
        });

        if (!servicoNacional && !servicoPorMunicipio.descricao) {
          throw new BadRequestException(
            `Descrição do serviço com código ${servico.codigo} não encontrada.`,
          );
        }

        // Usa a alíquota de ServicoPorMunicipio para o ISS, independentemente do regime
        const aliquotaIss: number = servicoPorMunicipio.aliquota || 0;
        if (aliquotaIss < 0 || aliquotaIss > 5) {
          throw new BadRequestException(
            `Alíquota do serviço ${servico.codigo} deve estar entre 0 e 5%.`,
          );
        }

        let valorIss = 0;
        let valorPis = 0;
        let valorCofins = 0;
        let valorInss = 0;
        let valorIr = 0;
        let valorCsll = 0;

        // Valores devidos (para o DAS, no Simples Nacional)
        let valorIssDevido = 0;
        let valorPisDevido = 0;
        let valorCofinsDevido = 0;
        let valorIrDevido = 0;
        let valorCsllDevido = 0;

        const isServicoComRetencao = SERVICOS_COM_RETENCAO_INSS.includes(
          servico.codigo,
        );

        // Para o Simples Nacional, usamos determinarAliquotaSimplesNacional para os impostos federais
        let aliquotaFederalSimples: number = 0;
        let aliquotaIssSimples: number = 0;
        if (regimeTributario === 'SIMPLES_NACIONAL') {
          if (faturamento === null || faturamento === undefined) {
            throw new BadRequestException(
              'Faturamento é obrigatório para o Simples Nacional.',
            );
          }
          const aliquotaSimples =
            this.determinarAliquotaSimplesNacional(faturamento);
          // Determina as proporções dinamicamente
          const { proporcaoIss, proporcaoFederais } =
            this.determinarProporcoesSimplesNacional(faturamento);
          aliquotaFederalSimples = aliquotaSimples * proporcaoFederais;
          aliquotaIssSimples = aliquotaSimples * proporcaoIss;
        }

        // Calcula o ISS devido com base na alíquota municipal ou na proporção do Simples Nacional
        const issMunicipal = baseCalculo * (aliquotaIss / 100);
        const issSimples =
          regimeTributario === 'SIMPLES_NACIONAL'
            ? baseCalculo * (aliquotaIssSimples / 100)
            : 0;

        // No Simples Nacional, usamos a alíquota do Simples Nacional para o ISS devido no DAS
        if (regimeTributario === 'SIMPLES_NACIONAL') {
          valorIss = issMunicipal; // Para registro na nota
          valorIssDevido = issRetido ? 0 : issSimples; // Para o DAS
        } else {
          valorIss = issMunicipal;
          valorIssDevido = issRetido ? 0 : issMunicipal;
        }

        switch (regimeTributario) {
          case 'SIMPLES_NACIONAL': {
            // Impostos federais: calculamos os valores devidos (para o DAS) e os valores retidos (se aplicável)
            valorPisDevido =
              (baseCalculo * (aliquotaFederalSimples * (0.65 / 6.15))) / 100;
            valorCofinsDevido =
              (baseCalculo * (aliquotaFederalSimples * (3.0 / 6.15))) / 100;
            valorIrDevido =
              (baseCalculo * (aliquotaFederalSimples * (1.5 / 6.15))) / 100;
            valorCsllDevido =
              (baseCalculo * (aliquotaFederalSimples * (1.0 / 6.15))) / 100;

            valorPis = pisRetido ? valorPisDevido : 0;
            valorCofins = cofinsRetido ? valorCofinsDevido : 0;
            valorIr = irRetido ? valorIrDevido : 0;
            valorCsll = csllRetido ? valorCsllDevido : 0;

            valorInss =
              inssRetido && tipoTomador === 'JURIDICA' && isServicoComRetencao
                ? baseCalculo * (aliquotasFederais.INSS / 100)
                : 0;
            break;
          }
          case 'LUCRO_PRESUMIDO':
            valorIssDevido = issRetido ? 0 : issMunicipal;
            valorPis = pisRetido
              ? baseCalculo * (aliquotasFederais.PIS / 100)
              : 0;
            valorCofins = cofinsRetido
              ? baseCalculo * (aliquotasFederais.COFINS / 100)
              : 0;
            valorIr = irRetido
              ? baseCalculo * (aliquotasFederais.IRPJ / 100)
              : 0;
            valorCsll = csllRetido
              ? baseCalculo * (aliquotasFederais.CSLL / 100)
              : 0;
            valorInss =
              inssRetido &&
              tipoTomador === 'JURIDICA' &&
              isServicoComRetencao &&
              tipoRecolhimento !== 'SOCIEDADES_DE_PROFISSIONAIS'
                ? baseCalculo *
                  (servico.codigo === '7.02'
                    ? 3.5 / 100
                    : aliquotasFederais.INSS / 100)
                : 0;
            break;
          case 'LUCRO_REAL':
            valorIssDevido = issRetido ? 0 : issMunicipal;
            valorPis = pisRetido
              ? baseCalculo * (aliquotasFederais.PIS / 100)
              : 0;
            valorCofins = cofinsRetido
              ? baseCalculo * (aliquotasFederais.COFINS / 100)
              : 0;
            valorIr = irRetido
              ? baseCalculo * (aliquotasFederais.IRPJ / 100)
              : 0;
            valorCsll = csllRetido
              ? baseCalculo * (aliquotasFederais.CSLL / 100)
              : 0;
            valorInss =
              inssRetido &&
              tipoTomador === 'JURIDICA' &&
              isServicoComRetencao &&
              tipoRecolhimento !== 'SOCIEDADES_DE_PROFISSIONAIS'
                ? baseCalculo *
                  (servico.codigo === '7.02'
                    ? 3.5 / 100
                    : aliquotasFederais.INSS / 100)
                : 0;
            break;
          case 'MEI':
            valorIssDevido = issRetido ? 0 : issMunicipal;
            if (pisRetido) {
              throw new BadRequestException(
                'MEI não está sujeito à retenção de PIS.',
              );
            }
            if (cofinsRetido) {
              throw new BadRequestException(
                'MEI não está sujeito à retenção de COFINS.',
              );
            }
            if (irRetido) {
              throw new BadRequestException(
                'MEI não está sujeito à retenção de IR.',
              );
            }
            if (csllRetido) {
              throw new BadRequestException(
                'MEI não está sujeito à retenção de CSLL.',
              );
            }
            valorPis = 0;
            valorCofins = 0;
            valorIr = 0;
            valorCsll = 0;
            if (
              inssRetido &&
              (!isServicoComRetencao || tipoTomador !== 'JURIDICA')
            ) {
              throw new BadRequestException(
                'Retenção de INSS para MEI só é permitida para serviços específicos e tomador pessoa jurídica.',
              );
            }
            valorInss =
              inssRetido && tipoTomador === 'JURIDICA' && isServicoComRetencao
                ? baseCalculo * (aliquotasFederais.INSS / 100)
                : 0;
            break;
          default:
            throw new BadRequestException('Regime tributário inválido');
        }

        const totalRetencoes =
          (issRetido ? valorIss : 0) +
          valorPis +
          valorCofins +
          valorInss +
          valorIr +
          valorCsll;

        const totalDevidoPorServico =
          valorIssDevido +
          (pisRetido ? 0 : valorPisDevido) +
          (cofinsRetido ? 0 : valorCofinsDevido) +
          (irRetido ? 0 : valorIrDevido) +
          (csllRetido ? 0 : valorCsllDevido) +
          valorInss;

        const valorLiquido = baseCalculo - totalRetencoes;

        totalImposto += totalRetencoes;
        totalImpostosDevidos += totalDevidoPorServico;

        return {
          codigo: servico.codigo,
          descricao:
            servicoNacional?.descricao || servicoPorMunicipio.descricao,
          valorBase: servico.valor,
          codigoTributacaoMunicipio: servico.codigo,
          aliquota: aliquotaIss,
          impostos: {
            valorIss: parseFloat(valorIss.toFixed(2)),
            valorIssDevido: parseFloat(valorIssDevido.toFixed(2)),
            valorPis: parseFloat(valorPis.toFixed(2)),
            valorPisDevido: parseFloat(valorPisDevido.toFixed(2)),
            valorCofins: parseFloat(valorCofins.toFixed(2)),
            valorCofinsDevido: parseFloat(valorCofinsDevido.toFixed(2)),
            valorInss: parseFloat(valorInss.toFixed(2)),
            valorIr: parseFloat(valorIr.toFixed(2)),
            valorIrDevido: parseFloat(valorIrDevido.toFixed(2)),
            valorCsll: parseFloat(valorCsll.toFixed(2)),
            valorCsllDevido: parseFloat(valorCsllDevido.toFixed(2)),
            valorLiquido: parseFloat(valorLiquido.toFixed(2)),
          },
          valorDeducoes: servico.valorDeducoes || 0,
        };
      }),
    );

    return {
      servicosDetalhados,
      totalImposto: parseFloat(totalImposto.toFixed(2)),
      totalImpostosDevidos: parseFloat(totalImpostosDevidos.toFixed(2)),
    };
  }

  /**
   * Valida uma nota fiscal com base na chave de acesso e código de verificação.
   * @param chaveAcesso - Chave de acesso da nota fiscal.
   * @param codigoVerificacao - Código de verificação da nota fiscal.
   * @returns Resultado da validação.
   */
  async validarNota(
    chaveAcesso: string,
    codigoVerificacao: string,
  ): Promise<{ valida: boolean; mensagem: string; frontendUrl?: string }> {
    const notaFiscal = await this.prisma.notaFiscal.findFirst({
      where: { chaveAcesso },
      include: { nfseDetalhes: true },
    });

    if (!notaFiscal) {
      return {
        valida: false,
        frontendUrl: this.configService.get<string>('FRONTEND_URL'),
        mensagem: 'Nota Fiscal não encontrada.',
      };
    }

    if (!notaFiscal.nfseDetalhes) {
      return {
        valida: false,
        frontendUrl: this.configService.get<string>('FRONTEND_URL'),
        mensagem: 'Detalhes da NFS-e não encontrados.',
      };
    }

    if (notaFiscal.nfseDetalhes.codigoVerificacao !== codigoVerificacao) {
      return {
        valida: false,
        frontendUrl: this.configService.get<string>('FRONTEND_URL'),
        mensagem: 'Código de verificação inválido.',
      };
    }

    if (notaFiscal.status !== 'EMITIDA') {
      return {
        valida: false,
        frontendUrl: this.configService.get<string>('FRONTEND_URL'),
        mensagem: `Nota Fiscal está ${notaFiscal.status.toLowerCase()}.`,
      };
    }

    return {
      valida: true,
      frontendUrl: this.configService.get<string>('FRONTEND_URL'),
      mensagem: 'Nota Fiscal válida.',
    };
  }

  async getNotasInfo(usuario: UsuarioWithContribuinte) {
    const contribuinte = await this.prisma.contribuinte.findFirst({
      where: {
        Usuario: {
          id: usuario.id,
        },
      },
      include: { Usuario: true },
    });

    if (!contribuinte) {
      throw new NotFoundException('Contribuinte não encontrado.');
    }

    const assinaturaAtiva = await this.prisma.assinatura.findFirst({
      where: {
        contribuinteId: contribuinte.id,
        status: StatusAssinatura.ACTIVE,
      },
      include: { plano: true },
    });

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const numeroNotasEmitidas = await this.prisma.notaFiscal.count({
      where: {
        contribuinteId: contribuinte.id,
        status: 'EMITIDA',
        createdAt: {
          gte: startOfMonth,
        },
      },
    });

    return {
      notasEmitidas: numeroNotasEmitidas,
      limiteNotas: assinaturaAtiva?.plano?.limiteNotas ?? 15,
      plano: assinaturaAtiva?.plano ?? null,
    };
  }
}
