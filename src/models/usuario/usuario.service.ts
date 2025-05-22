import {
  BadRequestException,
  HttpStatus,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { EmailQueueService } from 'src/email-queue/email-queue.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { v4 as uuidv4 } from 'uuid';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateSenhaDto } from './dto/update-senha.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';

@Injectable()
export class UsuarioService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly emailQueueService: EmailQueueService,
    private readonly configService: ConfigService,
  ) {}

  async create(createUsuarioDto: CreateUsuarioDto) {
    // Valida se o email e confirmacao_email são diferentes
    if (createUsuarioDto.email !== createUsuarioDto.confirmacao_email) {
      throw new BadRequestException('Os emails devem ser iguais');
    }
    // Valida se a senha e confirmacao_senha são diferentes
    if (createUsuarioDto.senha !== createUsuarioDto.confirmacao_senha) {
      throw new BadRequestException('As senhas devem ser iguais');
    }

    // Verificar se o email já existe (ignorando usuários deletados)
    const emailExists = await this.prisma.usuario.findFirst({
      where: {
        email: createUsuarioDto.email,
        deletedAt: null,
      },
    });

    if (emailExists) {
      throw new UnauthorizedException('Email já cadastrado');
    }

    return await this.prisma.$transaction(async (tx) => {
      // Gerar um token de verificação único
      const verificationToken = uuidv4();

      const hashedPassword = await bcrypt.hash(createUsuarioDto.senha, 10);

      if (verificationToken && hashedPassword) {
        const usuario = await tx.usuario.create({
          data: {
            email: createUsuarioDto.email,
            senha: hashedPassword,
            role: 'CONTRIBUINTE',
            emailVerificationToken: verificationToken, // Armazena o token de verificação
            emailVerified: false, // E-mail não verificado por padrão
          },
        });

        // Enviar o e-mail de confirmação
        await this.emailQueueService.addEmailJob({
          to: createUsuarioDto.email,
          subject: 'Confirme seu e-mail - Simplifica Nota Fiscal',
          template: 'email-verificacao',
          context: {
            nome: createUsuarioDto.email.split('@')[0], // Usa a parte antes do @ como nome
            confirmationLink: `${this.configService.get<string>('BACKEND_URL')}/auth/confirm-email?token=${verificationToken}`,
          },
        });

        return {
          status: HttpStatus.CREATED,
          message:
            'Usuário criado com sucesso! Um e-mail de confirmação foi enviado.',
          data: {
            usuario,
          },
        };
      }
    });
  }

  findAll() {
    return `This action returns all usuario`;
  }

  async findOne(id: number) {
    const usuario = await this.prisma.usuario.findUnique({
      where: {
        id,
      },
      include: {
        contribuinte: {
          include: {
            CnaesSecundarios: true,
            municipio: true,
          },
        },
      },
    });

    // Validar se o id que está sendo passado perternce ao meu usuario, se não for lançar uma exceção
    if (!usuario) {
      throw new UnauthorizedException('Usuário nao encontrado');
    }

    // Validar se o id que está sendo passado perternce ao meu usuario, se não for lançar uma exceção
    // Permitir acessar o dado de outro usuario se a role do meu usuario que está fazendo a requisão for ADMIN ou GESTOR
    if (
      id !== usuario.id &&
      usuario.role !== Role.ADMIN &&
      usuario.role !== Role.GESTOR
    ) {
      throw new UnauthorizedException('Vocé nao pode acessar esse recurso');
    }

    return usuario;
  }

  update(id: number, updateUsuarioDto: UpdateUsuarioDto) {
    return {
      id,
      updateUsuarioDto,
    };
  }

  remove(id: number) {
    return `This action removes a #${id} usuario`;
  }

  async updateRefrechToken(id: number, refreshToken: string | null) {
    return await this.prisma.usuario.update({
      where: { id },
      data: { refresh_token: refreshToken },
    });
  }

  // Valida as credenciais do usuário (email e senha)
  async validateUserCredentials(email: string, senha: string) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { email },
      include: {
        contribuinte: {
          include: {
            CnaesSecundarios: true,
            municipio: true,
          },
        },
      },
    });

    if (!usuario) {
      throw new UnauthorizedException('Usuário não encontrado');
    }

    const isPasswordValid = await bcrypt.compare(senha, usuario.senha);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Senha incorreta');
    }

    return usuario; // Retorna o usuário se as credenciais estiverem corretas
  }

  async updateRefreshToken(userId: number, newRefreshToken: string) {
    await this.prisma.usuario.update({
      where: { id: userId },
      data: { refresh_token: newRefreshToken },
    });
  }

  async findOneByRefreshToken(refreshToken: string) {
    return await this.prisma.usuario.findFirst({
      where: { refresh_token: refreshToken },
    });
  }

  async alterarSenha(userId: number, updateSenhaDto: UpdateSenhaDto) {
    // Buscar o usuário no banco
    const usuario = await this.prisma.usuario.findUnique({
      where: { id: userId },
    });

    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado');
    }

    // Verificar se a senha atual está correta
    const isPasswordValid = await bcrypt.compare(
      updateSenhaDto.senha,
      usuario.senha,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Senha atual incorreta');
    }

    // Verificar se a nova senha é igual à senha atual
    if (updateSenhaDto.senha === updateSenhaDto.nova_senha) {
      throw new BadRequestException(
        'A nova senha deve ser diferente da senha atual',
      );
    }

    // Criptografar a nova senha
    const hashedNewPassword = await bcrypt.hash(updateSenhaDto.nova_senha, 10);

    // Atualizar a senha no banco
    await this.prisma.usuario.update({
      where: { id: userId },
      data: { senha: hashedNewPassword },
    });

    return {
      status: HttpStatus.OK,
      message: 'Senha atualizada com sucesso!',
    };
  }

  async verifyEmailToken(token: string) {
    const usuario = await this.prisma.usuario.findFirst({
      where: { emailVerificationToken: token },
    });

    if (!usuario || usuario.deletedAt) {
      throw new BadRequestException(
        'Token de verificação inválido ou usuário deletado',
      );
    }

    if (usuario.emailVerified) {
      throw new BadRequestException('E-mail já foi verificado');
    }

    await this.prisma.usuario.update({
      where: { id: usuario.id },
      data: {
        emailVerified: true,
        emailVerificationToken: null,
      },
    });

    return usuario;
  }

  async softDeleteUser(id: number) {
    const usuario = await this.findOne(id);
    if (!usuario) {
      throw new BadRequestException(
        'Usuário não encontrado ou já foi deletado',
      );
    }

    return this.prisma.usuario.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        refresh_token: null,
      },
    });
  }

  async recoverUser(id: number) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { id },
    });

    if (!usuario) {
      throw new BadRequestException('Usuário não encontrado');
    }

    if (!usuario.deletedAt) {
      throw new BadRequestException('Usuário não está deletado');
    }

    return this.prisma.usuario.update({
      where: { id },
      data: {
        deletedAt: null,
      },
    });
  }

  async findByEmail(email: string) {
    return await this.prisma.usuario.findUnique({
      where: { email },
    });
  }

  async findByCpfOrCnpj(cpfCnpj: string) {
    return await this.prisma.usuario.findFirst({
      select: {
        email: true,
      },
      where: {
        OR: [
          {
            contribuinte: {
              cnpj_cpf: cpfCnpj,
            },
          },
        ],
      },
    });
  }

  // Novo método para enviar o e-mail de recuperação de senha
  async sendPasswordResetEmail(email: string, resetLink: string) {
    await this.emailQueueService.addEmailJob({
      to: email,
      subject: 'Recuperação de Senha - Simplifica Nota Fiscal',
      template: 'resetar-senha-email',
      context: {
        nome: email.split('@')[0],
        resetLink,
        frontendUrl: this.configService.get<string>('FRONTEND_URL'),
      },
    });
  }
}
