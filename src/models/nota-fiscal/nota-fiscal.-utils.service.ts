// src/modules/nota-fiscal/nota-fiscal.service.ts
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  RegimeTributario,
  TipoNotaFiscal,
  TipoRecolhimento,
} from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { FAIXAS_SIMPLES_NACIONAL } from './data/faixas-simples-nacional';
import { SERVICOS_COM_RETENCAO_INSS } from './data/servicos-retencao-inss';

interface ServicoParcial {
  codigo: string;
  discriminacao: string;
  valor: number;
  codigoTributacaoMunicipio?: string | null;
  aliquota?: number | null;
  valorDeducoes?: number;
}

@Injectable()
export class NotaFiscalUtilsService {
  constructor(private readonly prisma: PrismaService) {}

  async getServicosPermitidos(contribuinteId: number) {
    const contribuinte = await this.prisma.contribuinte.findUnique({
      where: { id: contribuinteId },
      include: { CnaesSecundarios: true },
    });

    if (!contribuinte) {
      throw new NotFoundException('Contribuinte não encontrado.');
    }

    const cnaes = [
      contribuinte.cnae,
      ...contribuinte.CnaesSecundarios.map((c) => c.codigo),
    ].filter((cnae): cnae is string => cnae !== null);

    if (cnaes.length === 0) {
      throw new BadRequestException('Nenhum CNAE associado ao contribuinte.');
    }

    return this.prisma.servicoCnae.findMany({
      where: { cnaes: { hasSome: cnaes } },
    });
  }

  async validarServico(
    contribuinteId: number,
    codigoServico: string,
  ): Promise<void> {
    const servicosPermitidos = await this.getServicosPermitidos(contribuinteId);
    const servicoValido = servicosPermitidos.find(
      (servico) => servico.codigoServico === codigoServico,
    );

    if (!servicoValido) {
      throw new BadRequestException(
        `O serviço com código ${codigoServico} não é permitido para os CNAEs do contribuinte.`,
      );
    }
  }

  async gerarNumeroESerie(contribuinteId: number, tipoNotaFiscal: string) {
    // Define a série com base no tipo de nota fiscal
    const prefixoSerie = tipoNotaFiscal === 'SERVICO' ? 'NFS' : 'NF';

    // Busca a última nota fiscal do contribuinte pra determinar o próximo número e série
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
      // Incrementa o número
      const ultimoNumero = parseInt(ultimaNota.numero, 10);
      numero = (ultimoNumero + 1).toString().padStart(9, '0');

      // Verifica se a série precisa ser incrementada (ex.: NFS001, NFS002, etc.)
      const match = ultimaNota.serie.match(/^NFS(\d+)$/);
      if (match) {
        const sufixoSerie = parseInt(match[1], 10);
        // Se o número ultrapassar 999999999, incrementa a série
        if (ultimoNumero >= 999999999) {
          serie = `${prefixoSerie}${(sufixoSerie + 1).toString().padStart(3, '0')}`;
          numero = '000000001'; // Reseta o número
        } else {
          serie = ultimaNota.serie;
        }
      } else {
        serie = `${prefixoSerie}001`;
      }
    } else {
      // Primeira nota fiscal do contribuinte
      numero = '000000001';
      serie = `${prefixoSerie}001`;
    }

    // Verifica se a combinação numero/serie já existe (pra evitar duplicatas)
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

  calcularDV(chaveParcial: string): number {
    const pesos = Array(43)
      .fill(0)
      .map((_, i) => (i % 8) + 2); // 2, 3, 4, 5, 6, 7, 8, 9
    let soma = 0;
    console.log('Chave parcial pro DV:', chaveParcial);
    for (let i = 0; i < chaveParcial.length; i++) {
      const digito = parseInt(chaveParcial.charAt(i), 10);
      if (isNaN(digito)) {
        console.log(
          `Caractere inválido na posição ${i}: ${chaveParcial.charAt(i)}`,
        );
        continue; // Pula caracteres não numéricos
      }
      soma += digito * pesos[i];
    }
    const resto = soma % 11;
    const dv = resto === 0 || resto === 1 ? 0 : 11 - resto;
    console.log('DV calculado:', dv);
    return dv;
  }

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
    console.log('Chave parcial antes do DV:', chaveParcial);
    const dv = this.calcularDV(chaveParcial);
    return `${chaveParcial}${dv}`;
  }

  gerarCodigoVerificacao() {
    return Math.random().toString(36).substring(2, 10).toUpperCase();
  }

  private determinarAliquotaSimplesNacional(faturamento: number): number {
    const faixa = FAIXAS_SIMPLES_NACIONAL.find(
      (f) => faturamento >= f.min && faturamento <= f.max,
    );
    return faixa ? faixa.aliquota : 0;
  }

  async calcularImpostos(
    contribuinteId: number,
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
  ): Promise<{
    servicosDetalhados: any[];
    totalImposto: number;
    totalImpostosDevidos: number;
  }> {
    // Valida se os serviços são permitidos pros CNAEs do contribuinte
    for (const servico of servicos) {
      await this.validarServico(contribuinteId, servico.codigo);
    }

    let totalImposto = 0;
    let totalImpostosDevidos = 0;

    const aliquotasFederais = {
      PIS: 0.65,
      COFINS: 3.0,
      INSS: 11.0,
      IRPJ: 1.5,
      CSLL: 1.0,
    };

    // Busca os serviços permitidos pra pegar a alíquota máxima
    const servicosPermitidos = await this.getServicosPermitidos(contribuinteId);

    const servicosDetalhados = servicos.map((servico) => {
      const baseCalculo = servico.valor - (servico.valorDeducoes || 0);
      let aliquotaIss = servico.aliquota || 0;
      let valorIss = 0;
      let valorPis = 0;
      let valorCofins = 0;
      let valorInss = 0;
      let valorIr = 0;
      let valorCsll = 0;

      // Busca o serviço no servicosPermitidos pra pegar a alíquota máxima
      const servicoCnae = servicosPermitidos.find(
        (s) => s.codigoServico === servico.codigo,
      );
      if (!servicoCnae) {
        throw new BadRequestException(
          `Serviço com código ${servico.codigo} não encontrado.`,
        );
      }

      const isServicoComRetencao = SERVICOS_COM_RETENCAO_INSS.includes(
        servico.codigo,
      );

      switch (regimeTributario) {
        case 'SIMPLES_NACIONAL': {
          if (!faturamento) {
            throw new BadRequestException(
              'Faturamento é obrigatório para o Simples Nacional.',
            );
          }
          aliquotaIss = this.determinarAliquotaSimplesNacional(faturamento);
          aliquotaIss = Math.min(aliquotaIss, servicoCnae.aliquotaMaxima);
          valorIss = baseCalculo * (aliquotaIss / 100);
          const proporcaoFederais = 0.4;
          const aliquotaFederal = aliquotaIss * proporcaoFederais;
          valorPis = pisRetido
            ? (baseCalculo * (aliquotaFederal * (0.65 / 6.15))) / 100
            : 0;
          valorCofins = cofinsRetido
            ? (baseCalculo * (aliquotaFederal * (3.0 / 6.15))) / 100
            : 0;
          valorIr = irRetido
            ? (baseCalculo * (aliquotaFederal * (1.5 / 6.15))) / 100
            : 0;
          valorCsll = csllRetido
            ? (baseCalculo * (aliquotaFederal * (1.0 / 6.15))) / 100
            : 0;
          valorInss =
            inssRetido && tipoTomador === 'JURIDICA' && isServicoComRetencao
              ? baseCalculo * (aliquotasFederais.INSS / 100)
              : 0;
          break;
        }
        case 'LUCRO_PRESUMIDO':
          aliquotaIss = Math.min(
            aliquotaIss || 5.0,
            servicoCnae.aliquotaMaxima,
          );
          valorIss = baseCalculo * (aliquotaIss / 100);
          valorPis = pisRetido
            ? baseCalculo * (aliquotasFederais.PIS / 100)
            : 0;
          valorCofins = cofinsRetido
            ? baseCalculo * (aliquotasFederais.COFINS / 100)
            : 0;
          valorIr = irRetido ? baseCalculo * (aliquotasFederais.IRPJ / 100) : 0;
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
          aliquotaIss = Math.min(
            aliquotaIss || 5.0,
            servicoCnae.aliquotaMaxima,
          );
          valorIss = baseCalculo * (aliquotaIss / 100);
          valorPis = pisRetido
            ? baseCalculo * (aliquotasFederais.PIS / 100)
            : 0;
          valorCofins = cofinsRetido
            ? baseCalculo * (aliquotasFederais.COFINS / 100)
            : 0;
          valorIr = irRetido ? baseCalculo * (aliquotasFederais.IRPJ / 100) : 0;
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
          aliquotaIss = Math.min(
            aliquotaIss || 5.0,
            servicoCnae.aliquotaMaxima,
          );
          valorIss = baseCalculo * (aliquotaIss / 100);
          valorPis = 0;
          valorCofins = 0;
          valorIr = 0;
          valorCsll = 0;
          valorInss = 0;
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
        valorIss + valorPis + valorCofins + valorInss + valorIr + valorCsll;

      const valorLiquido = baseCalculo - totalRetencoes;

      totalImposto += totalRetencoes;
      totalImpostosDevidos += totalDevidoPorServico;

      return {
        codigo: servico.codigo,
        descricao: servico.discriminacao,
        valorBase: servico.valor,
        codigoTributacaoMunicipio:
          servico.codigoTributacaoMunicipio || servico.codigo,
        aliquota: aliquotaIss,
        impostos: {
          valorIss: parseFloat(valorIss.toFixed(2)),
          valorPis: parseFloat(valorPis.toFixed(2)),
          valorCofins: parseFloat(valorCofins.toFixed(2)),
          valorInss: parseFloat(valorInss.toFixed(2)),
          valorIr: parseFloat(valorIr.toFixed(2)),
          valorCsll: parseFloat(valorCsll.toFixed(2)),
          valorLiquido: parseFloat(valorLiquido.toFixed(2)),
        },
        valorDeducoes: servico.valorDeducoes || 0,
      };
    });

    return {
      servicosDetalhados,
      totalImposto: parseFloat(totalImposto.toFixed(2)),
      totalImpostosDevidos: parseFloat(totalImpostosDevidos.toFixed(2)),
    };
  }

  async validarNota(
    chaveAcesso: string,
    codigoVerificacao: string,
  ): Promise<{ valida: boolean; mensagem: string }> {
    const notaFiscal = await this.prisma.notaFiscal.findFirst({
      where: { chaveAcesso },
      include: { nfseDetalhes: true },
    });

    if (!notaFiscal) {
      throw new NotFoundException({
        valida: false,
        mensagem: 'Nota Fiscal não encontrada.',
      });
    }

    if (!notaFiscal.nfseDetalhes) {
      throw new NotFoundException({
        valida: false,
        mensagem: 'Detalhes da NFS-e não encontrados.',
      });
    }

    if (notaFiscal.nfseDetalhes.codigoVerificacao !== codigoVerificacao) {
      throw new BadRequestException({
        valida: false,
        mensagem: 'Código de verificação inválido.',
      });
    }

    if (notaFiscal.status !== 'EMITIDA') {
      return {
        valida: false,
        mensagem: `Nota Fiscal está ${notaFiscal.status.toLowerCase()}.`,
      };
    }

    return { valida: true, mensagem: 'Nota Fiscal válida.' };
  }
}
