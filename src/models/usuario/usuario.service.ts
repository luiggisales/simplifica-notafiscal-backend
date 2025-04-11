import {
  BadRequestException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';

@Injectable()
export class UsuarioService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createUsuarioDto: CreateUsuarioDto) {
    // Valida se a senha e confirmacao_senha são diferentes
    if (createUsuarioDto.senha !== createUsuarioDto.confirmacao_senha) {
      throw new BadRequestException('As senhas devem ser iguais');
    }

    // Verificar se o email ja existe
    const emailExists = await this.prisma.usuario.findUnique({
      where: {
        email: createUsuarioDto.email,
      },
    });

    if (emailExists) {
      throw new UnauthorizedException('Email ja cadastrado');
    }

    const hashedPassword = await bcrypt.hash(createUsuarioDto.senha, 10);

    const usuario = await this.prisma.usuario.create({
      data: {
        email: createUsuarioDto.email,
        senha: hashedPassword,
        role: 'CONTRIBUINTE',
      },
    });

    return {
      status: HttpStatus.CREATED,
      message: 'Usuário criado com sucesso!',
      data: {
        usuario,
      },
    };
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
}
