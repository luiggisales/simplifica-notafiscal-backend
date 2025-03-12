import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Role, Usuario } from '@prisma/client';
import { generateXmlNFSe } from 'src/models/utils/generate-xml-nfse';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateNotaFiscalServicoDto } from '../dto/servico/create-nfs-e.dto';
import { NotaFiscalService } from '../nota-fiscal.service';

@Injectable()
export class NFSeService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notafiscalService: NotaFiscalService,
  ) {}

  private async verificarContribuinte(
    usuario: Usuario,
    contribuinteId: number,
  ) {
    // Verifica se o usuário é um contribuinte e se o contribuinteId pertence a ele
    if (
      usuario.role === Role.CONTRIBUINTE &&
      usuario.contribuinteId !== contribuinteId
    ) {
      throw new BadRequestException(
        'Você não pode manipular notas fiscais de outros contribuintes.',
      );
    }

    // Verifica se o contribuinte existe no banco de dados
    const contribuinte = await this.prisma.contribuinte.findUnique({
      where: { id: contribuinteId },
    });

    if (!contribuinte) {
      throw new BadRequestException('Contribuinte não encontrado.');
    }

    return contribuinte;
  }

  async create(
    usuario: Usuario,
    createNotaFiscalServicoDto: CreateNotaFiscalServicoDto,
  ) {
    // Inicia a transação
    const transaction = await this.prisma.$transaction(async (prisma) => {
      // Verifica o contribuinte
      const contribuinte = await this.verificarContribuinte(
        usuario,
        createNotaFiscalServicoDto.contribuinteId,
      );

      // Verifica se já existe uma nota fiscal com o mesmo número e série para o mesmo contribuinte
      const notaFiscalExistente = await prisma.notaFiscal.findFirst({
        where: {
          numero: createNotaFiscalServicoDto.numero,
          serie: createNotaFiscalServicoDto.serie,
          contribuinteId: createNotaFiscalServicoDto.contribuinteId,
        },
      });

      if (notaFiscalExistente) {
        throw new BadRequestException(
          'Já existe uma nota fiscal com o mesmo número e série para este contribuinte.',
        );
      }

      // Calcula o valor total da nota fiscal
      const valorTotal = createNotaFiscalServicoDto.servicos.reduce(
        (total, servico) => total + servico.valor,
        0,
      );

      // Cria ou encontra o tomador
      let tomador = await prisma.tomador.findUnique({
        where: { cpfCnpj: createNotaFiscalServicoDto.tomador.cpfCnpj },
      });

      if (!tomador) {
        // Se o tomador não existir, cria um novo
        tomador = await prisma.tomador.create({
          data: {
            cpfCnpj: createNotaFiscalServicoDto.tomador.cpfCnpj,
            nome: createNotaFiscalServicoDto.tomador.nome,
            endereco: createNotaFiscalServicoDto.tomador.endereco,
            municipio: createNotaFiscalServicoDto.tomador.municipio,
            uf: createNotaFiscalServicoDto.tomador.uf,
            telefone: createNotaFiscalServicoDto.tomador.telefone,
            email: createNotaFiscalServicoDto.tomador.email,
          },
        });
      }

      // Gera a chave de acesso para a NFSe
      const chaveAcesso = await this.notafiscalService.gerarChaveNFSe(
        'SERVICO', // Tipo de nota fiscal
        createNotaFiscalServicoDto.numero,
        createNotaFiscalServicoDto.serie,
        '1', // Tipo de emissão (1 - Normal)
        createNotaFiscalServicoDto.contribuinteId,
      );

      // Verifica se todos os serviços possuem o mesmo código de tributação e alíquota
      const codigosTributacao = createNotaFiscalServicoDto.servicos.map(
        (servico) => servico.codigoTributacaoMunicipio,
      );
      const aliquotas = createNotaFiscalServicoDto.servicos.map(
        (servico) => servico.aliquota,
      );

      // Verifica se os códigos de tributação e as alíquotas são diferentes entre os serviços
      const temCodigosTributacaoDiferentes =
        new Set(codigosTributacao).size > 1;
      const temAliquotasDiferentes = new Set(aliquotas).size > 1;

      if (temCodigosTributacaoDiferentes) {
        console.warn('Os serviços possuem diferentes códigos de tributação.');
      }
      if (temAliquotasDiferentes) {
        console.warn('Os serviços possuem diferentes alíquotas.');
      }

      // Cria a nota fiscal no banco de dados
      const notaFiscal = await prisma.notaFiscal.create({
        data: {
          numero: createNotaFiscalServicoDto.numero,
          serie: createNotaFiscalServicoDto.serie,
          dataEmissao: new Date(),
          tipo: 'SERVICO',
          status: 'EMITIDA',
          naturezaOperacao: createNotaFiscalServicoDto.naturezaOperacao,
          valorTotal: valorTotal,
          chaveAcesso: chaveAcesso, // Armazena a chave de acesso
          discriminacao: createNotaFiscalServicoDto.discriminacao,
          issRetido: createNotaFiscalServicoDto.issRetido || false,
          contribuinteId: createNotaFiscalServicoDto.contribuinteId,
          tomadorId: tomador.id,
          servicos: {
            create: createNotaFiscalServicoDto.servicos.map((servico) => ({
              codigo: servico.codigo,
              discriminacao: servico.discriminacao,
              valor: servico.valor,
              codigoTributacaoMunicipio: servico.codigoTributacaoMunicipio,
              aliquota: servico.aliquota || 0,
            })),
          },
        },
        include: {
          servicos: true,
          tomador: true,
        },
      });

      // Gera o XML da NFSe
      const xmlNFSe = generateXmlNFSe({
        numero: notaFiscal.numero,
        serie: notaFiscal.serie,
        dataEmissao: notaFiscal.dataEmissao,
        naturezaOperacao: notaFiscal.naturezaOperacao,
        prestador: {
          cnpj: contribuinte.cnpj_cpf,
          inscricaoMunicipal: contribuinte.inscricao_municipal || '',
          razaoSocial: contribuinte.razao_social,
          endereco: contribuinte.logadouro || '',
          municipio: contribuinte.municipio || '',
          uf: contribuinte.uf || '',
        },
        tomador: {
          cpfCnpj: tomador.cpfCnpj,
          nome: tomador.nome,
          endereco: tomador.endereco || '',
          municipio: tomador.municipio || '',
          uf: tomador.uf || '',
        },
        servicos: createNotaFiscalServicoDto.servicos,
        valorTotal: valorTotal,
      });

      // Salva o XML gerado no banco de dados
      await prisma.nfseDetalhes.create({
        data: {
          codigoVerificacao: this.notafiscalService.gerarCodigoVerificacao(), // Código de verificação (gerado aleatoriamente)
          xml: xmlNFSe,
          notaFiscalId: notaFiscal.id,
        },
      });

      return {
        message: 'Nota Fiscal de Serviço criada com sucesso.',
        data: {
          ...notaFiscal,
          xml: xmlNFSe,
        },
      };
    });

    return transaction; // Retorna o resultado da transação
  }

  async findAll() {
    return await this.prisma.notaFiscal.findMany({
      where: {
        tipo: 'SERVICO',
      },
    });
  }

  async findOne(id: number) {
    const notaFiscal = await this.prisma.notaFiscal.findUnique({
      where: {
        id,
        tipo: 'SERVICO',
      },
      include: {
        tomador: true,
        servicos: true,
        contribuinte: true,
        nfseDetalhes: true,
      },
    });

    if (!notaFiscal) {
      throw new NotFoundException(`Nota fiscal com id: ${id} não econtrada`);
    }

    return {
      data: notaFiscal,
    };
  }
}
