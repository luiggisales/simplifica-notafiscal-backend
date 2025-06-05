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

    const isMobile = request.headers['x-client-type'] === 'mobile';

    let refreshToken: string | null = null;
    let deviceId: string | null = null;

    if (isMobile) {
      // Garantir que o corpo da requisição seja acessível
      refreshToken = request.body?.refreshToken || null;
      deviceId = request.body?.deviceId || null;
    } else {
      refreshToken =
        request.signedCookies?.[process.env.COOKIE_REFRESH_TOKEN as string] ??
        null;
      deviceId =
        request.signedCookies?.[process.env.COOKIE_DEVICE_ID as string] ?? null;
    }

    if (!refreshToken) {
      throw new UnauthorizedException('Refresh Token não fornecido.');
    }

    if (!deviceId) {
      throw new UnauthorizedException('Device ID não fornecido.');
    }

    // Verifica se o token foi revogado
    const revokedToken = await this.prisma.revokedToken.findUnique({
      where: { token: refreshToken },
    });

    if (revokedToken) {
      throw new UnauthorizedException('Refresh Token revogado.');
    }

    try {
      const payload: JwtPayload = this.jwtService.verify(refreshToken);

      if (!payload?.id) {
        throw new UnauthorizedException('Refresh Token inválido ou expirado.');
      }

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

      const isTokenValid = await bcrypt.compare(refreshToken, tokenInDb.token);
      if (!isTokenValid) {
        throw new UnauthorizedException('Refresh Token inválido.');
      }

      if (tokenInDb.expiresAt < new Date()) {
        throw new UnauthorizedException('Refresh Token expirado.');
      }

      request['user'] = payload;

      return true;
    } catch (error) {
      console.error('Erro na validação do Refresh Token:', error.message);
      throw new UnauthorizedException('Refresh Token inválido ou expirado.');
    }
  }
}
