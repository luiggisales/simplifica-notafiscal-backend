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
import { UsuarioService } from 'src/models/usuario/usuario.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { LoginRequestBody } from './dto/login.dto';
import { JwtPayload } from './strategies/jwt.strategy';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usuarioService: UsuarioService,
    private readonly prisma: PrismaService,
  ) {}

  async login(
    @Req() req,
    @Res({ passthrough: true }) res,
    loginDto: LoginRequestBody,
  ) {
    const { email, senha, deviceId } = loginDto;

    // Verifica as credenciais do usuário
    const usuario = await this.usuarioService.validateUserCredentials(
      email,
      senha,
    );

    if (!usuario) {
      throw new BadRequestException('Credenciais inválidas');
    }

    const existingToken = await this.prisma.refreshToken.findFirst({
      where: {
        usuarioId: usuario.id,
        deviceId: loginDto.deviceId,
      },
    });

    if (existingToken) {
      throw new BadRequestException(
        'Já existe uma sessão ativa para este dispositivo.',
      );
    }

    // Gera o access token para o usuário
    const accessToken = await this.generateToken(usuario);

    // Payload do JWT com as informações necessárias
    const payload: JwtPayload = {
      id: usuario.id,
      email: usuario.email,
      role: usuario.role,
      e_contribuinte: usuario.e_contribuinte,
      contribuinteId: Number(usuario.contribuinteId) || undefined,
      isContribuinteCadastroCompleto: usuario.isContribuinteCadastroCompleto,
    };

    // Gera o refresh token com base no payload
    const refreshToken = await this.jwtService.signAsync(payload, {
      expiresIn: '7d', // Expiração de 7 dias para o refresh token
    });

    // Cria o hash do refresh token para armazenamento seguro
    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);

    // Atualiza o refresh token no banco de dados do usuário
    await this.usuarioService.updateRefrechToken(
      usuario.id,
      hashedRefreshToken,
    );

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    // Associa o refresh token ao dispositivo específico
    await this.prisma.refreshToken.upsert({
      where: {
        deviceId_usuarioId: {
          deviceId: deviceId,
          usuarioId: usuario.id,
        },
      },
      update: {
        token: hashedRefreshToken,
        expiresAt: expiresAt,
      },
      create: {
        token: hashedRefreshToken,
        deviceId: deviceId,
        usuarioId: usuario.id,
        expiresAt: expiresAt,
      },
    });

    // Identifica o tipo de cliente (web ou mobile)
    const isMobile = req.headers['x-client-type'] === 'mobile';

    if (isMobile) {
      // Retorna o refresh token no corpo da resposta para clientes móveis
      return {
        status: HttpStatus.OK,
        message: 'Login efetuado com sucesso',
        data: {
          id: usuario.id,
          email: usuario.email,
          e_contribuinte: usuario.e_contribuinte,
          role: usuario.role,
          token: accessToken, // Access token gerado
          refreshToken: refreshToken, // Refresh token no corpo da resposta
          signed: true,
        },
      };
    } else {
      // Define o cookie HTTP-Only para o refresh token em navegadores
      res.cookie(process.env.COOKIE_REFRESH_TOKEN as string, refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/',
        maxAge: 7 * 24 * 60 * 60 * 1000,
        signed: true,
      });

      res.cookie(process.env.COOKIE_DEVICE_ID as string, deviceId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/',
        maxAge: 7 * 24 * 60 * 60 * 1000,
        signed: true,
      });

      // Retorna a resposta para o cliente com os dados de autenticação
      return {
        status: HttpStatus.OK,
        message: 'Login efetuado com sucesso',
        data: {
          id: usuario.id,
          email: usuario.email,
          e_contribuinte: usuario.e_contribuinte,
          role: usuario.role,
          token: accessToken, // Access token gerado
        },
      };
    }
  }

  // Método de logout
  async logout(
    @Req() req,
    @Res({ passthrough: true }) res,
    usuarioId: number,
    deviceId: string,
  ) {
    const usuario = await this.usuarioService.findOne(usuarioId);

    if (!usuario) {
      throw new UnauthorizedException('Usuário não encontrado.');
    }

    // Remove o refresh token do banco de dados
    await this.prisma.refreshToken.deleteMany({
      where: {
        usuarioId,
        deviceId,
      },
    });

    // Atualiza o refresh token no banco de dados do usuário
    await this.usuarioService.updateRefrechToken(usuarioId, null);

    // Identifica o tipo de cliente (web ou mobile)
    const isMobile = req.headers['x-client-type'] === 'mobile';

    if (!isMobile) {
      // Limpa os cookies apenas para clientes web
      res.clearCookie(process.env.COOKIE_REFRESH_TOKEN as string, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/',
        signed: true,
      });

      res.clearCookie(process.env.COOKIE_DEVICE_ID as string, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/',
        signed: true,
      });
    }

    return {
      status: HttpStatus.OK,
      message: 'Logout efetuado com sucesso.',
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
        e_contribuinte: user.e_contribuinte,
        contribuinteId: user.contribuinteId,
        isContribuinteCadastroCompleto: user.isContribuinteCadastroCompleto,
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
      isContribuinteCadastroCompleto: usuario.isContribuinteCadastroCompleto,
    };

    return await this.jwtService.signAsync(payload);
  }

  // Método de geração de refresh token
  async generateRefreshToken(refreshToken: string) {
    try {
      // Decodifica o refresh token
      const payload = await this.jwtService.verifyAsync(refreshToken);

      // Verifica se o usuário existe e tem o refresh token válido
      const usuario = await this.usuarioService.findOne(payload.id);
      if (
        !usuario ||
        !usuario.refresh_token ||
        !(await bcrypt.compare(refreshToken, usuario.refresh_token))
      ) {
        throw new UnauthorizedException('Refresh Token inválido');
      }

      // Gera um novo access token
      const newAccessToken = await this.generateToken(usuario);

      return {
        accessToken: newAccessToken,
      };
    } catch (error) {
      throw new UnauthorizedException('Refresh Token inválido ou expirado');
    }
  }

  async refreshToken(
    @Req() req,
    @Res({ passthrough: true }) res,
    refreshToken: string,
    deviceId: string,
  ) {
    try {
      // Verifica se o refresh token corresponde ao dispositivo
      const tokenInDB = await this.prisma.refreshToken.findFirst({
        where: {
          deviceId: deviceId,
        },
      });

      if (!tokenInDB) {
        throw new UnauthorizedException(
          'Nenhum token encontrado para este dispositivo.',
        );
      }

      // Verifica se o refresh token fornecido corresponde ao hash armazenado
      const isTokenValid = await bcrypt.compare(refreshToken, tokenInDB.token);
      if (!isTokenValid) {
        console.warn(
          `Tentativa de uso de refresh token inválido para o dispositivo ${deviceId}`,
        );
        throw new UnauthorizedException('Refresh token inválido.');
      }

      // Verifica se o refresh token está expirado
      const payload = await this.jwtService.verifyAsync(refreshToken);
      if (payload.exp * 1000 < Date.now()) {
        throw new UnauthorizedException('Refresh token expirado.');
      }

      if (!payload.id || !payload.email) {
        throw new UnauthorizedException('Payload do refresh token inválido.');
      }

      // Gera um novo access token
      const newAccessToken = await this.generateToken({
        id: payload.id,
        email: payload.email,
        role: payload.role,
        e_contribuinte: payload.e_contribuinte,
        contribuinteId: payload.contribuinteId,
        isContribuinteCadastroCompleto: payload.isContribuinteCadastroCompleto,
      });

      // Gera um novo refresh token
      const newRefreshToken = await this.jwtService.signAsync(
        { id: payload.id, email: payload.email },
        { expiresIn: '7d' },
      );

      // Cria o hash do novo refresh token
      const hashedNewRefreshToken = await bcrypt.hash(newRefreshToken, 10);
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      // Atualiza o refresh token no banco de dados
      await this.prisma.refreshToken.update({
        where: {
          id: tokenInDB.id,
        },
        data: {
          token: hashedNewRefreshToken,
          expiresAt: expiresAt,
        },
      });

      // Identifica o tipo de cliente (web ou mobile)
      const isMobile = req.headers['x-client-type'] === 'mobile';

      if (isMobile) {
        // Retorna o refresh token no corpo da resposta para clientes móveis
        return {
          accessToken: newAccessToken,
          refreshToken: newRefreshToken,
        };
      } else {
        // Define o cookie HTTP-Only para o refresh token em navegadores
        res.cookie(
          process.env.COOKIE_REFRESH_TOKEN as string,
          newRefreshToken,
          {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            path: '/',
            maxAge: 7 * 24 * 60 * 60 * 1000,
            signed: true,
          },
        );

        return {
          accessToken: newAccessToken,
        };
      }
    } catch (error) {
      console.error('Erro no refreshToken:', error.message);
      throw new UnauthorizedException(
        'Erro ao gerar refresh token: ' + error.message,
      );
    }
  }

  // Método para obter o Device ID associado ao Refresh Token
  async getDeviceIdByRefreshToken(refreshToken: string) {
    try {
      // Aqui declaramos explicitamente o tipo de retorno da consulta
      const tokenInDB = await this.prisma.refreshToken.findFirst({
        where: {
          token: refreshToken, // Verifica se o token corresponde
        },
      });

      // Se não encontrar o refresh token no banco de dados
      if (!tokenInDB) {
        throw new BadRequestException(
          'Refresh Token não encontrado no banco de dados',
        );
      }

      // Retorna o deviceId associado ao refresh token

      return {
        deviceId: tokenInDB.deviceId,
      };
    } catch (error) {
      throw new BadRequestException(
        'Erro ao buscar o deviceId para o refresh token',
      );
    }
  }
}
