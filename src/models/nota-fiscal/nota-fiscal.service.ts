import { BadRequestException, Injectable } from '@nestjs/common';
import { RegimeTributario, TipoRecolhimento } from '@prisma/client';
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
export class NotaFiscalService {
  constructor(private readonly prisma: PrismaService) {}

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

  calcularImpostos(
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
  ): { servicosDetalhados: any[]; totalImposto: number } {
    let totalImposto = 0;

    const aliquotasFederais = {
      PIS: 0.65,
      COFINS: 3.0,
      INSS: 11.0,
      IRPJ: 1.5,
      CSLL: 1.0,
    };

    const servicosDetalhados = servicos.map((servico) => {
      const baseCalculo = servico.valor - (servico.valorDeducoes || 0);
      let aliquotaIss = servico.aliquota || 0;
      let valorIss = 0;
      let valorPis = 0;
      let valorCofins = 0;
      let valorInss = 0;
      let valorIr = 0;
      let valorCsll = 0;

      const isServicoComRetencao = SERVICOS_COM_RETENCAO_INSS.includes(
        servico.codigo,
      );

      switch (regimeTributario) {
        case 'SIMPLES_NACIONAL': {
          if (!faturamento)
            throw new BadRequestException(
              'Faturamento é obrigatório para o Simples Nacional.',
            );
          aliquotaIss = this.determinarAliquotaSimplesNacional(faturamento);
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
      const valorLiquido = baseCalculo - totalRetencoes;

      totalImposto += totalRetencoes;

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
    };
  }
}
