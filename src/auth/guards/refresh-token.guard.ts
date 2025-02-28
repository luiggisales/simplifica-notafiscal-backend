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
    const deviceId = request.cookies?.['device_id'] ?? null; // Pega o deviceId dos cookies

    if (!refreshToken) {
      throw new UnauthorizedException('Refresh Token não fornecido.');
    }

    if (!deviceId) {
      throw new UnauthorizedException('Device ID não fornecido.');
    }

    try {
      // Verifica o refresh token
      const payload = this.jwtService.verify(refreshToken);

      if (!payload?.id) {
        throw new UnauthorizedException('Refresh Token inválido ou expirado.');
      }

      const dbUser = await this.usuarioService.findOne(payload.id);

      if (!dbUser?.refresh_token) {
        throw new UnauthorizedException('Usuário não possui um Refresh Token.');
      }

      // Verifica se o refresh token corresponde ao usuário e ao deviceId
      const tokenInDb = await this.prisma.refreshToken.findFirst({
        where: {
          token: refreshToken,
          deviceId: deviceId,
        },
      });

      if (!tokenInDb) {
        throw new UnauthorizedException(
          'Refresh Token não corresponde ao dispositivo.',
        );
      }

      // Verifica se o refresh token é válido comparando com o hash no banco
      const isTokenValid = await bcrypt.compare(
        refreshToken,
        dbUser.refresh_token,
      );

      if (!isTokenValid) {
        throw new UnauthorizedException('Refresh Token inválido.');
      }

      request['user'] = dbUser;

      return true;
    } catch (error) {
      console.error('Erro na validação do Refresh Token:', error.message);
      throw new UnauthorizedException('Refresh Token inválido ou expirado.');
    }
  }
}
