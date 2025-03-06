import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsuarioService } from 'src/models/usuario/usuario.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtPayload } from '../strategies/jwt.strategy';

@Injectable()
export class RefreshTokenGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private usuarioService: UsuarioService,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const refreshToken = request.cookies?.['refresh_token'] ?? null;
    const deviceId = request.cookies?.['device_id'] ?? null;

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

      request['user'] = payload; // Adiciona o payload ao request

      return true;
    } catch (error) {
      console.error('Erro na validação do Refresh Token:', error.message);
      throw new UnauthorizedException('Refresh Token inválido ou expirado.');
    }
  }
}
