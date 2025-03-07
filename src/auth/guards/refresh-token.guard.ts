import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtPayload } from '../strategies/jwt.strategy';

@Injectable()
export class RefreshTokenGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    // Acessa os cookies assinados
    const refreshToken =
      request.signedCookies?.[process.env.COOKIE_REFRESH_TOKEN as string] ??
      null;
    const deviceId =
      request.signedCookies?.[process.env.COOKIE_DEVICE_ID as string] ?? null;

    console.log(deviceId, refreshToken);

    if (!refreshToken) {
      throw new UnauthorizedException('Refresh Token não fornecido.');
    }

    if (!deviceId) {
      throw new UnauthorizedException('Device ID não fornecido.');
    }

    try {
      // Verifica o refresh token
      const payload: JwtPayload = this.jwtService.verify(refreshToken);

      if (!payload?.id) {
        throw new UnauthorizedException('Refresh Token inválido ou expirado.');
      }

      // Verifica se o refresh token corresponde ao dispositivo
      const tokenInDb = await this.prisma.refreshToken.findFirst({
        where: {
          deviceId: deviceId,
          usuarioId: payload.id,
        },
      });

      if (!tokenInDb) {
        throw new UnauthorizedException(
          'Refresh Token não encontrado para este dispositivo.',
        );
      }

      // Compara o refresh token enviado com o hash armazenado no banco de dados
      const isTokenValid = await bcrypt.compare(refreshToken, tokenInDb.token);
      if (!isTokenValid) {
        throw new UnauthorizedException('Refresh Token inválido.');
      }

      // Verifica se o refresh token está expirado
      if (tokenInDb.expiresAt < new Date()) {
        throw new UnauthorizedException('Refresh Token expirado.');
      }

      // Adiciona o payload ao request para uso posterior
      request['user'] = payload;

      return true;
    } catch (error) {
      console.error('Erro na validação do Refresh Token:', error.message);
      throw new UnauthorizedException('Refresh Token inválido ou expirado.');
    }
  }
}
