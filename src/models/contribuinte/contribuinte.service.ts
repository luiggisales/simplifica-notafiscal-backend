import {
  BadRequestException,
  ForbiddenException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, RegimeTributario, TipoRecolhimento } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { UsuarioWithContribuinte } from 'src/types/usuario-with-contribuinte';
import { MunicipioService } from '../municipio/municipio.service';
import { CreateContribuinteDto } from './dto/create-contribuinte.dto';

import { UploadService } from 'src/upload/upload.service';
import { PagamentoService } from '../pagamento/pagamento.service';
import {
  UpdateContribuinteDto,
  UpdatePerfilDto,
} from './dto/update-contribuinte.dto';

@Injectable()
export class ContribuinteService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly municipioService: MunicipioService,
    private readonly uploadService: UploadService,
    private readonly pagamentoService: PagamentoService,
  ) {}

  private async criarPlanoGratuito(contribuinteId: number) {
    // Valide se já possui plano antes de criar
    const planoExistente = await this.prisma.assinatura.findFirst({
      where: { contribuinteId },
    });

    if (planoExistente) {
      console.log('Contribuinte já possui plano, ignorando criação de grátis.');
      return;
    }

    await this.pagamentoService.create({
      billingType: 'PIX', // Ignorado se for plano grátis
      planoId: 1, // ID do plano gratuito
      contribuinteId,
    });
  }

  async create(
    usuarioId: number,
    createContribuinteDto: CreateContribuinteDto,
    logo?: Express.Multer.File,
  ) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { id: usuarioId },
      include: { contribuinte: true },
    });

    if (!usuario) throw new BadRequestException('Usuário não encontrado');
    if (usuario.contribuinte)
      throw new BadRequestException('Usuário já possui um contribuinte');

    const contribuinteExistente = await this.prisma.contribuinte.findUnique({
      where: { cnpj_cpf: createContribuinteDto.cnpj_cpf },
    });

    if (contribuinteExistente)
      throw new BadRequestException('Contribuinte já cadastrado');

    const municipio = await this.municipioService.findByCodigoIbge(
      createContribuinteDto.codigo_ibge.toString(),
    );

    if (!municipio)
      throw new NotFoundException(
        `Município com código IBGE ${createContribuinteDto.codigo_ibge} não encontrado`,
      );

    const novoContribuinte = await this.prisma.$transaction(async (tx) => {
      const contribuinteCriado = await tx.contribuinte.create({
        data: {
          nome: createContribuinteDto.nome,
          razao_social: createContribuinteDto.razao_social,
          cnpj_cpf: createContribuinteDto.cnpj_cpf,
          logradouro: createContribuinteDto.logradouro || '',
          numero_casa: createContribuinteDto.numero_casa || '',
          complemento: createContribuinteDto.complemento || '',
          bairro: createContribuinteDto.bairro || '',
          codigo_municipio: municipio.id,
          cep: createContribuinteDto.cep || '',
          telefone_comercial: createContribuinteDto.telefone_comercial || '',
          telefone_celular: createContribuinteDto.telefone_celular || '',
          uf: createContribuinteDto.uf || '',
          inscricao_municipal: createContribuinteDto.inscricao_municipal || '',
          pis_pasep_nit: createContribuinteDto.pis_pasep_nit || '',
          tipo_recolhimento:
            (createContribuinteDto.tipo_recolhimento as TipoRecolhimento) ||
            'AUTÔNOMO',
          regime_tributario:
            (createContribuinteDto.regime_tributario as RegimeTributario) ||
            'SIMPLES_NACIONAL',
          cnae: createContribuinteDto.cnae || '',
          CnaesSecundarios: {
            createMany: {
              data: createContribuinteDto.cnaesSecundarios || [],
            },
          },
          status: 'ATIVO',
          Usuario: {
            connect: { id: usuarioId },
          },
        },
        include: {
          CnaesSecundarios: true,
          municipio: true,
        },
      });

      if (logo) {
        const key_aws = await this.uploadService.uploadLogo(
          logo,
          contribuinteCriado.id,
        );

        await tx.contribuinte.update({
          where: { id: contribuinteCriado.id },
          data: {
            key_aws,
            name_file: logo.originalname,
          },
        });
      }

      await tx.usuario.update({
        where: { id: usuarioId },
        data: {
          isContribuinteCadastroCompleto: true,
          e_contribuinte: true,
        },
      });

      return tx.contribuinte.findUnique({
        where: { id: contribuinteCriado.id },
        include: { CnaesSecundarios: true, municipio: true },
      });
    });

    try {
      if (novoContribuinte) {
        await this.criarPlanoGratuito(novoContribuinte.id);
      }
    } catch (error) {
      // Logar erro e continuar, já que o plano é gratuito
      console.error(
        `Erro ao criar plano gratuito para contribuinte ${novoContribuinte?.id}:`,
        error,
      );
    }

    return {
      message: 'Contribuinte criado com sucesso!',
      status: HttpStatus.CREATED,
      data: novoContribuinte,
    };
  }

  async findAll(
    page: number = 1,
    pageSize: number = 10,
    search: string = '',
    filters: { [key: string]: any } = {},
  ) {
    const skip = (page - 1) * pageSize;
    const take = pageSize;

    const where: Prisma.ContribuinteWhereInput = {
      OR: [
        { nome: { contains: search, mode: 'insensitive' } },
        { cnpj_cpf: { contains: search, mode: 'insensitive' } },
        { razao_social: { contains: search, mode: 'insensitive' } },
      ],
      ...filters,
    };

    const [contribuintes, totalCount] = await Promise.all([
      this.prisma.contribuinte.findMany({
        skip,
        take,
        where,
        include: { municipio: true, CnaesSecundarios: true },
      }),
      this.prisma.contribuinte.count({ where }),
    ]);

    return {
      page,
      pageSize,
      totalCount,
      totalPages: Math.ceil(totalCount / pageSize),
      data: contribuintes,
    };
  }

  async findOne(id: number) {
    const contribuinte = await this.prisma.contribuinte.findUnique({
      where: { id },
      include: { municipio: true, CnaesSecundarios: true, Usuario: true },
    });

    if (!contribuinte) {
      throw new NotFoundException('Contribuinte não encontrado');
    }

    return contribuinte;
  }

  async update(id: number, updateContribuinteDto: UpdateContribuinteDto) {
    const contribuinteExistente = await this.prisma.contribuinte.findUnique({
      where: { id },
    });

    if (!contribuinteExistente) {
      throw new NotFoundException('Contribuinte não encontrado');
    }

    // Validar se o município existe, se fornecido
    let codigoMunicipio: number | undefined;
    if (updateContribuinteDto.codigo_ibge) {
      console.log(
        'Validando código IBGE do município (update):',
        updateContribuinteDto.codigo_ibge,
      );
      const municipio = await this.municipioService.findByCodigoIbge(
        updateContribuinteDto.codigo_ibge.toString(),
      );

      if (!municipio) {
        throw new NotFoundException(
          `Município com código IBGE ${updateContribuinteDto.codigo_ibge} não encontrado`,
        );
      }
      codigoMunicipio = municipio.id;
    }

    // Validar se o cnpj_cpf já existe em outro contribuinte
    if (
      updateContribuinteDto.cnpj_cpf &&
      updateContribuinteDto.cnpj_cpf !== contribuinteExistente.cnpj_cpf
    ) {
      const contribuinteComCnpjCpf = await this.prisma.contribuinte.findUnique({
        where: { cnpj_cpf: updateContribuinteDto.cnpj_cpf },
      });
      if (contribuinteComCnpjCpf) {
        throw new BadRequestException(
          'CNPJ/CPF já cadastrado para outro contribuinte',
        );
      }
    }

    const updatedContribuinte = await this.prisma.contribuinte.update({
      where: { id },
      data: {
        nome: updateContribuinteDto.nome,
        razao_social: updateContribuinteDto.razao_social,
        cnpj_cpf: updateContribuinteDto.cnpj_cpf,
        logradouro: updateContribuinteDto.logradouro,
        numero_casa: updateContribuinteDto.numero_casa,
        complemento: updateContribuinteDto.complemento,
        bairro: updateContribuinteDto.bairro,
        codigo_municipio: codigoMunicipio,
        cep: updateContribuinteDto.cep,
        telefone_comercial: updateContribuinteDto.telefone_comercial,
        telefone_celular: updateContribuinteDto.telefone_celular,
        uf: updateContribuinteDto.uf,
        inscricao_municipal: updateContribuinteDto.inscricao_municipal,
        pis_pasep_nit: updateContribuinteDto.pis_pasep_nit,
        // faturamento: updateContribuinteDto.faturamento,
        tipo_recolhimento:
          updateContribuinteDto.tipo_recolhimento as TipoRecolhimento,
        regime_tributario:
          updateContribuinteDto.regime_tributario as RegimeTributario,
        cnae: updateContribuinteDto.cnae,
        status: updateContribuinteDto.status,
        CnaesSecundarios: updateContribuinteDto.cnaesSecundarios
          ? {
              deleteMany: {}, // Remove os existentes
              createMany: { data: updateContribuinteDto.cnaesSecundarios },
            }
          : undefined,
      },
      include: { municipio: true, CnaesSecundarios: true },
    });

    return {
      message: 'Contribuinte atualizado com sucesso!',
      status: HttpStatus.OK,
      data: updatedContribuinte,
    };
  }

  async updatePerfil(contribuinteId: number, dto: UpdatePerfilDto) {
    // Verifica se o contribuinte existe
    const contribuinte = await this.prisma.contribuinte.findUnique({
      where: { id: contribuinteId },
      include: { municipio: true },
    });

    if (!contribuinte) {
      throw new NotFoundException('Contribuinte não encontrado.');
    }

    const dtoWithOutCnaesSecundarios = { ...dto };
    delete dtoWithOutCnaesSecundarios.cnaesSecundarios;

    // Atualiza apenas os campos permitidos
    const updatedContribuinte = await this.prisma.contribuinte.update({
      where: { id: contribuinteId },
      data: {
        ...dtoWithOutCnaesSecundarios,
        CnaesSecundarios: dto.cnaesSecundarios && {
          deleteMany: {}, // Remove os CNAEs secundários existentes
          create: dto.cnaesSecundarios?.map((cnae) => ({
            codigo: cnae.codigo,
            descricao: cnae.descricao,
          })),
        },
      },
      include: { municipio: true, CnaesSecundarios: true },
    });

    return updatedContribuinte;
  }

  async uploadLogoContribuinte(
    contribuinteId: number,
    logo: Express.Multer.File,
    usuario: UsuarioWithContribuinte,
  ) {
    if (!logo) {
      throw new BadRequestException('Nenhum arquivo foi enviado.');
    }

    // Verificar se o contribuinte pertence ao usuário autenticado
    const contribuinte = await this.prisma.contribuinte.findUnique({
      where: { id: contribuinteId },
      include: { Usuario: true },
    });

    if (contribuinte) {
      if (contribuinte?.Usuario?.id !== usuario.id) {
        throw new BadRequestException(
          'Contribuinte nao pertence ao usuario autenticado.',
        );
      }
    }

    if (!usuario.contribuinte) {
      throw new NotFoundException('Contribuinte não encontrado.');
    }

    if (contribuinteId !== usuario.contribuinte?.id) {
      throw new ForbiddenException(
        'Acesso negado. Você nao pode alterar a logo de outro contribuinte.',
      );
    }

    return await this.prisma.$transaction(async (tx) => {
      // Verifica se o mesmo arquivo está sendo feito o upload 2 vezes
      const logoExists = await tx.contribuinte.findUnique({
        where: { id: contribuinteId },
        select: { key_aws: true, name_file: true },
      });

      if (logoExists?.name_file === logo.originalname) {
        throw new BadRequestException('Logo ja cadastrada.');
      }

      if (logoExists?.key_aws) {
        await this.uploadService.deleteFile(logoExists.key_aws);
      }

      const key_aws = await this.uploadService.uploadLogo(logo, contribuinteId);
      await tx.contribuinte.update({
        where: { id: contribuinteId },
        data: {
          key_aws,
          name_file: logo.originalname,
        },
      });

      const logoSigned = await this.uploadService.getSignedUrl(key_aws);

      return {
        message: 'Logo atualizada com sucesso!',
        logo: logoSigned,
        status: HttpStatus.OK,
      };
    });
  }

  async removerLogoContribuinte(
    contribuinteId: number,
    usuario: UsuarioWithContribuinte,
  ) {
    // Verificar se o contribuinte pertence ao usuário autenticado
    const contribuinte = await this.prisma.contribuinte.findUnique({
      where: { id: contribuinteId },
      include: { Usuario: true },
    });

    if (contribuinte) {
      if (contribuinte?.Usuario?.id !== usuario.id) {
        throw new BadRequestException(
          'Contribuinte nao pertence ao usuario autenticado.',
        );
      }
    }

    if (!usuario.contribuinte) {
      throw new NotFoundException('Contribuinte não encontrado.');
    }

    if (contribuinteId !== usuario.contribuinte?.id) {
      throw new ForbiddenException(
        'Acesso negado. Você nao pode remover a logo de outro contribuinte.',
      );
    }

    return await this.prisma.$transaction(async (tx) => {
      const logoExists = await tx.contribuinte.findUnique({
        where: { id: contribuinteId },
        select: { key_aws: true, name_file: true },
      });

      if (!logoExists?.key_aws) {
        throw new BadRequestException('Logo nao cadastrada.');
      }

      // Deleta a logo do S3
      await this.uploadService.deleteFile(logoExists.key_aws);

      await tx.contribuinte.update({
        where: { id: contribuinteId },
        data: {
          key_aws: null,
          name_file: null,
        },
      });

      return {
        message: 'Logo removida com sucesso!',
        status: HttpStatus.OK,
      };
    });
  }

  async remove(id: number) {
    const contribuinte = await this.prisma.contribuinte.findUnique({
      where: { id },
      include: { NotaFiscal: true, Tomador: true },
    });

    if (!contribuinte) {
      throw new NotFoundException('Contribuinte não encontrado');
    }

    if (contribuinte.NotaFiscal.length > 0 || contribuinte.Tomador.length > 0) {
      throw new BadRequestException(
        'Contribuinte possui notas fiscais ou tomadores associados. Não pode ser deletado.',
      );
    }

    await this.prisma.contribuinte.delete({
      where: { id },
    });

    return {
      message: 'Contribuinte removido com sucesso!',
      status: HttpStatus.OK,
    };
  }
}
