import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { PrismaService } from 'src/prisma/prisma.service';
import { IS_PUBLIC_KEY } from '../decorators/is-public.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const token = request.headers['authorization']?.replace('Bearer ', '');
    console.log(token);

    if (!token) {
      throw new UnauthorizedException('Token não fornecido.');
    }

    // Verifica se o token está na lista de tokens revogados
    const revokedToken = await this.prisma.revokedToken.findUnique({
      where: { token },
    });

    if (revokedToken) {
      throw new UnauthorizedException('Token revogado.');
    }

    const canActivate = super.canActivate(context);
    if (typeof canActivate === 'boolean') {
      return canActivate;
    }

    return (canActivate as Promise<boolean>).catch(() => {
      throw new UnauthorizedException(
        'Acesso Negado: Token inválido ou expirado.',
      );
    });
  }
}
