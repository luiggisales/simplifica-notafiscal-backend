import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class PublicGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const refreshToken = request.cookies?.['refresh_token'];
    const deviceId = request.cookies?.['device_id'];

    if (!refreshToken || !deviceId) {
      throw new UnauthorizedException(
        'Refresh Token e Device ID são obrigatórios.',
      );
    }

    // Busca o refresh token no banco de dados
    const tokenInDb = await this.prisma.refreshToken.findFirst({
      where: {
        deviceId,
      },
    });

    if (!tokenInDb) {
      throw new UnauthorizedException('Refresh Token ou Device ID inválidos.');
    }

    // Compara o refresh token enviado com o hash armazenado no banco de dados
    const isTokenValid = await bcrypt.compare(refreshToken, tokenInDb.token);

    if (!isTokenValid) {
      throw new UnauthorizedException('Refresh Token ou Device ID inválidos.');
    }

    return true;
  }
}
