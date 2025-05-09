/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  BadRequestException,
  HttpStatus,
  Injectable,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Contribuinte } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { UsuarioService } from 'src/models/usuario/usuario.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { UploadService } from 'src/upload/upload.service';
import { v4 as uuidv4 } from 'uuid';
import { LoginRequestBody } from './dto/login.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { JwtPayload } from './strategies/jwt.strategy';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usuarioService: UsuarioService,
    private readonly prisma: PrismaService,
    private readonly uploadService: UploadService,
    private readonly configService: ConfigService,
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

    // Verifica se o e-mail do usuário foi verificado
    if (!usuario.emailVerified) {
      throw new BadRequestException(
        'E-mail não verificado. Por favor, confirme seu e-mail antes de fazer login.',
      );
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
      contribuinte: usuario.contribuinte || null,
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

    let logo: string | null = null;
    if (usuario.contribuinte && usuario.contribuinte.key_aws) {
      logo = await this.uploadService.getSignedUrl(
        usuario.contribuinte?.key_aws || '',
      );
    }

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
          contribuinte: usuario.contribuinte ?? null,
          role: usuario.role,
          token: accessToken,
          refreshToken: refreshToken,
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

      return {
        status: HttpStatus.OK,
        message: 'Login efetuado com sucesso',
        data: {
          id: usuario.id,
          email: usuario.email,
          contribuinte: {
            ...usuario.contribuinte,
            logo,
          },
          role: usuario.role,
          token: accessToken,
        },
      };
    }
  }

  async logout(
    @Req() req,
    @Res({ passthrough: true }) res,
    usuarioId: number,
    deviceId: string,
    accessToken?: string, // Access token a ser revogado (opcional, enviado pelo cliente)
    refreshToken?: string, // Refresh token a ser revogado (opcional, enviado pelo cliente)
  ) {
    const usuario = await this.usuarioService.findOne(usuarioId);

    if (!usuario) {
      throw new UnauthorizedException('Usuário não encontrado.');
    }

    // Verifica se o refresh token é válido (se fornecido)
    if (refreshToken) {
      const tokenInDb = await this.prisma.refreshToken.findFirst({
        where: {
          usuarioId,
          deviceId,
        },
      });

      if (!tokenInDb) {
        throw new UnauthorizedException(
          'Refresh Token não encontrado para este dispositivo.',
        );
      }

      const isTokenValid = await bcrypt.compare(refreshToken, tokenInDb.token);
      if (!isTokenValid) {
        throw new UnauthorizedException('Refresh Token inválido.');
      }

      // Verifica se o refresh token está expirado
      if (tokenInDb.expiresAt < new Date()) {
        throw new UnauthorizedException('Refresh Token expirado.');
      }
    }

    // Adiciona o access token à lista de tokens revogados (se fornecido)
    if (accessToken) {
      const payload = this.jwtService.decode(accessToken);
      if (payload && payload.exp) {
        await this.prisma.revokedToken.create({
          data: {
            token: accessToken,
            type: 'access',
            usuarioId,
            deviceId,
            expiresAt: new Date(payload.exp * 1000),
          },
        });
      }
    }

    // Adiciona o refresh token à lista de tokens revogados (se fornecido)
    if (refreshToken) {
      const payload = this.jwtService.decode(refreshToken);
      if (payload && payload.exp) {
        await this.prisma.revokedToken.create({
          data: {
            token: refreshToken,
            type: 'refresh',
            usuarioId,
            deviceId,
            expiresAt: new Date(payload.exp * 1000),
          },
        });
      }
    }

    // Remove o refresh token do banco de dados
    await this.prisma.refreshToken.deleteMany({
      where: {
        usuarioId,
        deviceId,
      },
    });

    // Limpa o refresh token do usuário
    await this.usuarioService.updateRefrechToken(usuarioId, null);

    // Identifica o tipo de cliente (web ou mobile)
    const isMobile = req.headers['x-client-type'] === 'mobile';

    if (!isMobile) {
      // Limpa os cookies para clientes web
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

  async getAuthenticatedUser(token: string) {
    try {
      // Verifica se o token está na lista de tokens revogados
      const revokedToken = await this.prisma.revokedToken.findUnique({
        where: { token },
      });

      if (revokedToken) {
        throw new UnauthorizedException('Token revogado.');
      }

      // Verifica o token e extrai o payload
      const payload: JwtPayload = this.jwtService.verify(token);

      // Busca o usuário no banco de dados
      const user = await this.usuarioService.findOne(payload.id);

      if (!user) {
        throw new BadRequestException('Usuário não encontrado');
      }

      let logo: string | null = null;
      if (user.contribuinte && user.contribuinte.key_aws) {
        logo = await this.uploadService.getSignedUrl(
          user.contribuinte?.key_aws || '',
        );
      }

      return {
        id: user.id,
        email: user.email,
        role: user.role,
        e_contribuinte: user.e_contribuinte,
        contribuinte: {
          ...user.contribuinte,
          logo,
        },
      };
    } catch (error) {
      throw new BadRequestException('Token inválido ou expirado');
    }
  }

  async generateToken(usuario: {
    id: number;
    email: string;
    role: string;
    e_contribuinte: boolean;
    contribuinte: Contribuinte | null;
  }) {
    const payload: JwtPayload = {
      id: usuario.id,
      email: usuario.email,
      role: usuario.role,
      e_contribuinte: usuario.e_contribuinte,
      contribuinte: usuario.contribuinte || null,
    };

    return await this.jwtService.signAsync(payload);
  }

  async generateRefreshToken(refreshToken: string) {
    try {
      // Verifica se o refresh token está na lista de tokens revogados
      const revokedToken = await this.prisma.revokedToken.findUnique({
        where: { token: refreshToken },
      });

      if (revokedToken) {
        throw new UnauthorizedException('Refresh Token revogado.');
      }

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
      // Verifica se o refresh token está na lista de tokens revogados
      const revokedToken = await this.prisma.revokedToken.findUnique({
        where: { token: refreshToken },
      });

      if (revokedToken) {
        throw new UnauthorizedException('Refresh Token revogado.');
      }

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
        contribuinte: payload.contribuinte,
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
        return {
          accessToken: newAccessToken,
          refreshToken: newRefreshToken,
        };
      } else {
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

  async getDeviceIdByRefreshToken(refreshToken: string) {
    try {
      const tokenInDB = await this.prisma.refreshToken.findFirst({
        where: {
          token: refreshToken,
        },
      });

      if (!tokenInDB) {
        throw new BadRequestException(
          'Refresh Token não encontrado no banco de dados',
        );
      }

      return {
        deviceId: tokenInDB.deviceId,
      };
    } catch (error) {
      throw new BadRequestException(
        'Erro ao buscar o deviceId para o refresh token',
      );
    }
  }

  async confirmEmail(token: string) {
    try {
      const usuario = await this.usuarioService.verifyEmailToken(token);
      return {
        success: true,
        nome: usuario.email.split('@')[0],
        frontendUrl: this.configService.get<string>('FRONTEND_URL'), // Adiciona o FRONTEND_URL
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Erro ao confirmar o e-mail',
      };
    }
  }

  async softDeleteUser(userId: number, @Res({ passthrough: true }) res) {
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

    await this.usuarioService.softDeleteUser(userId);

    return {
      status: HttpStatus.OK,
      message:
        'Conta desativada com sucesso. Você pode reativá-la a qualquer momento.',
    };
  }

  async recoverUser(userId: number) {
    const usuario = await this.usuarioService.recoverUser(userId);

    return {
      status: 200,
      message: 'Conta recuperada com sucesso.',
      data: {
        id: usuario.id,
        email: usuario.email,
      },
    };
  }

  async renderResetPassword(token: string, success?: string) {
    // Se success=true, não precisamos validar o token, apenas mostrar a mensagem de sucesso
    if (success === 'true') {
      return {
        success: true,
        message: 'Senha redefinida com sucesso.',
        frontendUrl: this.configService.get<string>('FRONTEND_URL'),
        backendUrl: this.configService.get<string>('BACKEND_URL'),
      };
    }

    // Caso contrário, validar o token
    if (!token) {
      return {
        error: true,
        message: 'Token de recuperação não fornecido.',
        frontendUrl: this.configService.get<string>('FRONTEND_URL'),
        backendUrl: this.configService.get<string>('BACKEND_URL'),
      };
    }

    const usuario = await this.prisma.usuario.findFirst({
      where: {
        resetPasswordToken: token,
      },
    });

    if (!usuario) {
      return {
        error: true,
        message: 'Token inválido.',
        frontendUrl: this.configService.get<string>('FRONTEND_URL'),
        backendUrl: this.configService.get<string>('BACKEND_URL'),
      };
    }

    if (
      !usuario.resetPasswordExpires ||
      usuario.resetPasswordExpires < new Date()
    ) {
      return {
        error: true,
        message: 'Token expirado.',
        frontendUrl: this.configService.get<string>('FRONTEND_URL'),
        backendUrl: this.configService.get<string>('BACKEND_URL'),
      };
    }

    return {
      token,
      frontendUrl: this.configService.get<string>('FRONTEND_URL'),
      backendUrl: this.configService.get<string>('BACKEND_URL'),
    };
  }

  // Novo método para iniciar o processo de recuperação de senha
  async initiatePasswordReset(cpfCnpj: string) {
    const usuario = await this.usuarioService.findByCpfOrCnpj(cpfCnpj);
    if (!usuario || !usuario.email) {
      throw new BadRequestException('CPF/CNPJ não encontrado.');
    }

    // Gerar um token de recuperação de senha
    const resetToken = uuidv4();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // Expira em 1 hora

    // Armazenar o token e a expiração no banco
    await this.prisma.usuario.update({
      where: { email: usuario.email },
      data: {
        resetPasswordToken: resetToken,
        resetPasswordExpires: expiresAt,
      },
    });

    // Enviar o e-mail de recuperação
    const resetLink = `${this.configService.get<string>('BACKEND_URL')}/auth/reset-password?token=${resetToken}`;
    await this.usuarioService.sendPasswordResetEmail(usuario.email, resetLink);

    // Mascarar o e-mail para retorno ao frontend
    const maskedEmail = this.maskEmail(usuario.email);

    return {
      status: HttpStatus.OK,
      message: `Um e-mail de recuperação foi enviado para ${maskedEmail}.`,
    };
  }

  // Novo método para redefinir a senha
  async resetPassword(dto: ResetPasswordDto) {
    const { novaSenha, confirmacaoNovaSenha, token } = dto;

    // Validar o token
    const usuario = await this.prisma.usuario.findFirst({
      where: {
        resetPasswordToken: token,
      },
    });

    if (!usuario) {
      throw new BadRequestException('Token inválido ou expirado.');
    }

    // Verificar expiração
    if (
      !usuario.resetPasswordExpires ||
      usuario.resetPasswordExpires < new Date()
    ) {
      throw new BadRequestException('Token expirado.');
    }

    // Validar as senhas
    if (novaSenha !== confirmacaoNovaSenha) {
      throw new BadRequestException('As senhas não coincidem.');
    }

    // Criptografar a nova senha
    const hashedPassword = await bcrypt.hash(novaSenha, 10);

    // Atualizar a senha e limpar o token
    await this.prisma.usuario.update({
      where: { id: usuario.id },
      data: {
        senha: hashedPassword,
        resetPasswordToken: null,
        resetPasswordExpires: null,
      },
    });

    return {
      status: HttpStatus.OK,
      message: 'Senha redefinida com sucesso.',
    };
  }

  // Método para mascarar o e-mail
  private maskEmail(email: string): string {
    const [localPart, domain] = email.split('@');
    const [domainName, domainExt] = domain.split('.');

    const maskPart = (str: string, visibleChars: number) => {
      if (str.length <= visibleChars * 2) {
        return str;
      }
      const start = str.substring(0, visibleChars);
      const end = str.substring(str.length - visibleChars);
      const masked = start + 'x'.repeat(str.length - visibleChars * 2) + end;
      return masked;
    };

    const maskedLocalPart = maskPart(localPart, 2);
    const maskedDomainName = maskPart(domainName, 2);

    return `${maskedLocalPart}@${maskedDomainName}.${domainExt}`;
  }
}
