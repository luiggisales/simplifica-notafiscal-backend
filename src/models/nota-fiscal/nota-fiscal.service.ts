import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class NotaFiscalService {
  constructor(private readonly prisma: PrismaService) {}

  // Função para calcular o dígito verificador (DV) de um código de acesso
  calcularDV(chaveParcial: string): number {
    const pesos = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    let soma = 0;

    // Calculando a soma ponderada
    for (let i = 0; i < chaveParcial.length; i++) {
      soma += parseInt(chaveParcial.charAt(i)) * pesos[i];
    }

    // Calculando o módulo 11
    const resto = soma % 11;
    if (resto === 0 || resto === 1) {
      return 0;
    } else {
      return 11 - resto;
    }
  }

  // Função para gerar a chave de acesso da NFSe
  gerarChaveAcesso({
    ufs, // Código do estado (2 caracteres)
    anoMes, // Ano e mês da emissão (AAAA-MM)
    cnpj, // CNPJ do emitente (14 caracteres)
    modelo, // Modelo da nota fiscal (2 caracteres)
    serie, // Série da nota fiscal (2 caracteres)
    numero, // Número da nota fiscal (9 caracteres)
    tipoEmissao, // Tipo de emissão (1 = normal, 2 = contingência)
    tipoNotaFiscal, // Tipo de nota fiscal (ex: SERVICO, PRODUTO)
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
    // Concatena as partes da chave de acesso
    let chaveParcial = `${ufs}${anoMes}${cnpj}${modelo}${serie}${numero}${tipoEmissao}`;

    // Para NF-e (Modelo 55)
    if (tipoNotaFiscal === 'SERVICO') {
      chaveParcial = chaveParcial.slice(0, 43); // Ajusta para 43 caracteres (NF-e)
    }

    // Calcula o dígito verificador (DV)
    const dv = this.calcularDV(chaveParcial);

    // Adiciona o DV no final
    const chaveAcesso = `${chaveParcial}${dv}`;

    return chaveAcesso;
  }

  // Função para gerar a chave da NFSe com validação
  async gerarChaveNFSe(
    tipoNotaFiscal: string,
    numero: string,
    serie: string,
    tipoEmissao: string,
    contribuinteId: number,
  ) {
    const contribuinte = await this.prisma.contribuinte.findUnique({
      where: { id: contribuinteId },
    });

    if (!contribuinte) {
      throw new BadRequestException('Contribuinte não encontrado!');
    }

    const ufs = contribuinte.uf ?? 'SP'; // Fallback para 'SP' caso o estado não esteja definido
    const anoMes = new Date().toISOString().slice(0, 7).replace('-', ''); // YYYYMM
    const cnpj = contribuinte.cnpj_cpf.replace(/[^\d]+/g, ''); // Remove caracteres não numéricos
    const modelo = tipoNotaFiscal === 'SERVICO' ? '55' : '56'; // Modelo da nota fiscal

    if (
      !ufs ||
      !anoMes ||
      !cnpj ||
      !modelo ||
      !serie ||
      !numero ||
      !tipoEmissao
    ) {
      throw new BadRequestException(
        'Dados incompletos para gerar a chave de acesso.',
      );
    }

    const chaveAcesso = this.gerarChaveAcesso({
      ufs,
      anoMes,
      cnpj,
      modelo,
      serie,
      numero,
      tipoEmissao,
      tipoNotaFiscal,
    });

    return chaveAcesso;
  }

  // Função para gerar e salvar o código de verificação da NFSe no banco de dados
  gerarCodigoVerificacao() {
    // Gerar o código de verificação (um código simples gerado aleatoriamente ou de uma lógica de sua escolha)
    const codigoVerificacao = Math.random()
      .toString(36)
      .substring(2, 10)
      .toUpperCase(); // Gera um código aleatório

    return codigoVerificacao; // Retorna o código de verificação gerado
  }
}
