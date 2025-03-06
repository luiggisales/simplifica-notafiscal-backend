import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { IS_PUBLIC_KEY } from '../decorators/is-public.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext): boolean | Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    // Converte o retorno para `Promise<boolean>` caso seja um `Observable`
    const canActivate = super.canActivate(context);
    if (typeof canActivate === 'boolean') {
      return canActivate;
    }

    return (canActivate as Promise<boolean>).catch((error) => {
      console.error('Erro na verificação do token JWT:', error);
      throw new UnauthorizedException(
        'Acesso Negado: Token inválido ou expirado.',
      );
    });
  }
}
