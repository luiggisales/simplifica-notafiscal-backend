/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  BadRequestException,
  HttpStatus,
  Injectable,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Usuario } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { Request, Response } from 'express';
import { UsuarioService } from 'src/models/usuario/usuario.service';
import { LoginRequestBody } from './dto/login.dto';
import { JwtPayload } from './strategies/jwt.strategy';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usuarioService: UsuarioService,
  ) {}

  // Método de login
  async login(@Res({ passthrough: true }) res, loginDto: LoginRequestBody) {
    const { email, senha } = loginDto;

    // Aqui, o UsersService vai verificar as credenciais e retornar o usuário
    const usuario = await this.usuarioService.validateUserCredentials(
      email,
      senha,
    );

    if (!usuario) {
      throw new BadRequestException('Credenciais inválidas');
    }

    const accessToken = await this.generateToken(usuario);

    const payload: JwtPayload = {
      id: usuario.id,
      email: usuario.email,
      role: usuario.role,
      e_contribuinte: usuario.e_contribuinte,
      contribuinteId: Number(usuario.contribuinteId) || undefined,
    };

    const refreshToken = await this.jwtService.signAsync(payload, {
      expiresIn: '7d',
    });

    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
    await this.usuarioService.updateRefrechToken(
      usuario.id,
      hashedRefreshToken,
    );

    // Define o cookie HTTP-Only
    res.cookie('refresh_token', refreshToken, {
      httpOnly: true, // Impede acesso ao cookie via JavaScript
      secure: process.env.NODE_ENV === 'production', // Só envia o cookie via HTTPS
      sameSite: 'Strict', // Evita que o cookie seja enviado em requisições de outros sites
      maxAge: 7 * 24 * 60 * 60 * 1000, // Expiração do cookie de 7 dias
    });

    return {
      status: HttpStatus.OK,
      message: 'Login efetuado com sucesso',
      data: {
        id: usuario.id,
        email: usuario.email,
        e_contribuinte: usuario.e_contribuinte,
        role: usuario.role,
        token: accessToken,
        refreshToken,
      },
    };
  }

  // Método de logout
  async logout(usuarioId: number, @Res({ passthrough: true }) res: Response) {
    // Busca o usuário para ver se o token está salvo
    const usuario = await this.usuarioService.findOne(usuarioId);

    if (!usuario || !usuario.refresh_token) {
      throw new UnauthorizedException('Usuário já está deslogado');
    }

    // Remove o refresh token do banco
    await this.usuarioService.updateRefrechToken(usuarioId, null);

    console.log('Logout bem-sucedido para o usuário:', usuarioId);

    return {
      status: HttpStatus.OK,
      message: 'Logout efetuado com sucesso',
    };
  }

  // Método para obter usuário autenticado
  async getAuthenticatedUser(token: string) {
    try {
      // Verifica o token e extrai o payload
      const payload: JwtPayload = this.jwtService.verify(token);

      // Busca o usuário no banco de dados
      const user = await this.usuarioService.findOne(payload.id);

      if (!user) {
        throw new BadRequestException('Usuário não encontrado');
      }

      return {
        id: user.id,
        email: user.email,
        role: user.role,
      };
    } catch (error) {
      throw new BadRequestException('Token inválido ou expirado');
    }
  }

  // Gerar o token JWT
  async generateToken(usuario: Omit<Usuario, 'refresh_token' | 'senha'>) {
    const payload: JwtPayload = {
      id: usuario.id,
      email: usuario.email,
      role: usuario.role,
      e_contribuinte: usuario.e_contribuinte,
      contribuinteId: Number(usuario.contribuinteId) || undefined,
    };

    return await this.jwtService.signAsync(payload);
  }

  // Método de geração de refresh token
  async generateRefreshToken(refreshToken: string) {
    try {
      // Decodifica o refresh token
      const payload = await this.jwtService.verifyAsync(refreshToken);

      // Busca o usuário e verifica se ele tem o refresh token correspondente
      const usuario = await this.usuarioService.findOne(payload.id);

      // Se o usuário ou o token não for encontrado, lança uma exceção única
      if (
        !usuario?.refresh_token ||
        !(await bcrypt.compare(refreshToken, usuario.refresh_token))
      ) {
        throw new BadRequestException('Refresh Token inválido');
      }

      // Gera novo access token
      const newAccessToken = await this.generateToken(usuario);

      return {
        accessToken: newAccessToken,
      };
    } catch (error) {
      // Lança uma exceção única no caso de erro
      throw new BadRequestException('Refresh Token inválido');
    }
  }

  async getUserByRefreshToken(refreshToken: string) {
    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10); // Hash do token recebido
    return await this.usuarioService.findOneByRefreshToken(hashedRefreshToken);
  }

  async refreshToken(@Req() request: Request, @Res() response: Response) {
    const refreshToken = request.cookies['refresh_token'];

    if (!refreshToken) {
      throw new BadRequestException('Refresh Token não fornecido');
    }

    // Validação do refresh token no banco
    const usuario = await this.getUserByRefreshToken(refreshToken);
    if (!usuario) {
      throw new BadRequestException('Refresh Token inválido ou expirado');
    }

    // Gere um novo refresh token e access token
    const accessToken = await this.generateToken(usuario);
    const newRefreshToken = await this.generateRefreshToken(refreshToken);

    // Armazene o novo refresh token no banco de dados de forma segura
    await this.usuarioService.updateRefreshToken(
      usuario.id,
      newRefreshToken.accessToken,
    );

    // Enviar o novo refresh token no cookie HttpOnly
    response.cookie('refresh_token', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // Só envia via HTTPS em produção
      maxAge: 60 * 60 * 24 * 7 * 1000, // 7 dias
    });

    return {
      token: accessToken,
    };
  }
}
