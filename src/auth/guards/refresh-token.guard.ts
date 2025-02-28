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
    const deviceId = request.body?.deviceId ?? null; // Pegando o deviceId do corpo

    if (!refreshToken) {
      console.log('Refresh Token não fornecido');
      throw new UnauthorizedException('Refresh Token não fornecido.');
    }

    if (!deviceId) {
      console.log('Device ID não fornecido');
      throw new UnauthorizedException('Device ID não fornecido.');
    }

    try {
      // Verifica o refresh token
      const payload = this.jwtService.verify(refreshToken);
      console.log('Payload do Refresh Token:', payload);

      if (!payload?.id) {
        console.log('Refresh Token inválido ou expirado.');
        throw new UnauthorizedException('Refresh Token inválido ou expirado.');
      }

      const dbUser = await this.usuarioService.findOne(payload.id);

      if (!dbUser?.refresh_token) {
        console.log('Usuário não possui um Refresh Token.');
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
        console.log('Refresh Token não corresponde ao dispositivo.');
        throw new UnauthorizedException(
          'Refresh Token não corresponde ao dispositivo.',
        );
      }

      // Verifica se o refresh token é válido comparando com o hash no banco
      const isTokenValid = await bcrypt.compare(
        refreshToken,
        dbUser.refresh_token,
      );
      console.log('Comparação do token no banco:', isTokenValid);

      if (!isTokenValid) {
        console.log('Refresh Token inválido');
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
