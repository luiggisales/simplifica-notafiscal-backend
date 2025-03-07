import { BadRequestException, HttpStatus, Injectable } from '@nestjs/common';
import { Role, Usuario } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { generateXmlNFSe } from '../utils/generate-xml-nfse';
import { CreateNotaFiscalServicoDto } from './dto/create-nota-fiscal.dto';
import { UpdateNotaFiscalServicoDto } from './dto/update-nota-fiscal.dto';

@Injectable()
export class NotaFiscalService {
  constructor(private readonly prisma: PrismaService) {}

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
  async createNotaFiscalServico(
    usuario: Usuario,
    createNotaFiscalServicoDto: CreateNotaFiscalServicoDto,
  ) {
    // Validar o contribuinte
    const contribuinte = await this.verificarContribuinte(
      usuario,
      createNotaFiscalServicoDto.contribuinteId,
    );

    // Verifica se já existe uma nota fiscal com o mesmo número e série para o mesmo contribuinte
    const notaFiscalExistente = await this.prisma.notaFiscal.findFirst({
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

    // Utiliza uma transação para garantir a atomicidade das operações
    const notaFiscal = await this.prisma.$transaction(async (prisma) => {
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

      // Cria a nota fiscal de serviço
      const notaFiscalCriada = await prisma.notaFiscal.create({
        data: {
          numero: createNotaFiscalServicoDto.numero,
          serie: createNotaFiscalServicoDto.serie,
          dataEmissao: new Date(), // Gerada automaticamente
          tipo: 'SERVICO', // Define o tipo da nota fiscal como serviço
          naturezaOperacao: createNotaFiscalServicoDto.naturezaOperacao,
          status: 'EMITIDA', // Define o status inicial como EMITIDA
          valorTotal: valorTotal, // Salva o valor total da nota fiscal
          contribuinteId: createNotaFiscalServicoDto.contribuinteId, // Vincula a nota fiscal ao contribuinte
          tomadorId: tomador.id, // Vincula a nota fiscal ao tomador
        },
      });

      // Cria os serviços associados à nota fiscal
      const servicosCriados = await prisma.servico.createMany({
        data: createNotaFiscalServicoDto.servicos.map((servico) => ({
          descricao: servico.descricao,
          valor: servico.valor,
          notaFiscalId: notaFiscalCriada.id, // Associa o serviço à nota fiscal criada
        })),
      });

      // Gera o XML da NFSe
      const xmlNFSe = generateXmlNFSe({
        numero: notaFiscalCriada.numero,
        serie: notaFiscalCriada.serie,
        dataEmissao: notaFiscalCriada.dataEmissao,
        naturezaOperacao: notaFiscalCriada.naturezaOperacao,
        prestador: {
          cnpj: contribuinte?.cnpj_cpf || '', // CNPJ do contribuinte (prestador)
          inscricaoMunicipal: contribuinte?.inscricao_municipal || '', // Inscrição municipal do contribuinte
          razaoSocial: contribuinte?.razao_social || '', // Razão social do contribuinte
          endereco: contribuinte?.logadouro || '', // Endereço do contribuinte
          municipio: contribuinte?.municipio || '', // Município do contribuinte
          uf: contribuinte?.uf || '', // UF do contribuinte
        },
        tomador: {
          cpfCnpj: tomador.cpfCnpj, // CPF/CNPJ do tomador
          nome: tomador.nome, // Nome do tomador
          endereco: tomador.endereco || '', // Endereço do tomador
          municipio: tomador.municipio || '', // Município do tomador
          uf: tomador.uf || '', // UF do tomador
        },
        servicos: createNotaFiscalServicoDto.servicos,
        valorTotal: valorTotal, // Usa o valor total calculado
      });

      // Cria os detalhes da NFSe
      const nfseDetalhes = await prisma.nfseDetalhes.create({
        data: {
          codigoVerificacao: 'ABC123', // Código de verificação (pode ser gerado ou obtido de um sistema externo)
          xml: xmlNFSe, // XML gerado
          notaFiscalId: notaFiscalCriada.id, // Associa os detalhes à nota fiscal criada
        },
      });

      // Retorna a nota fiscal criada com os serviços e detalhes associados
      return {
        ...notaFiscalCriada,
        servicos: servicosCriados,
        nfseDetalhes,
        tomador,
      };
    });

    return {
      message: 'Nota Fiscal de Serviço criada com sucesso.',
      status: HttpStatus.CREATED,
      data: notaFiscal,
    };
  }

  async findAll() {
    const notafiscal = await this.prisma.notaFiscal.findMany({
      include: {
        contribuinte: true,
        tomador: true,
        servicos: true,
        nfseDetalhes: true,
      },
    });

    return {
      data: notafiscal,
    };
  }

  findOne(id: number) {
    return `This action returns a #${id} notaFiscal`;
  }

  updateNotaFiscalServico(
    id: number,
    updateNotaFiscalDto: UpdateNotaFiscalServicoDto,
  ) {
    return {
      id,
      updateNotaFiscalDto,
    };
  }

  remove(id: number) {
    return `This action removes a #${id} notaFiscal`;
  }
}
