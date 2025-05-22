import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Usuario } from '@prisma/client';
import { UsuarioService } from 'src/models/usuario/usuario.service';

interface AuthRequest extends Request {
  user: Usuario;
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private usuarioService: UsuarioService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.get<string[]>(
      'roles',
      context.getHandler(),
    );
    const request = context.switchToHttp().getRequest<AuthRequest>();

    if (!request?.user) {
      throw new ForbiddenException('Acesso Negado: Usuário não autenticado.');
    }

    const { id } = request.user;
    const usuario = await this.usuarioService.findOne(id);

    if (!usuario) {
      throw new ForbiddenException('Acesso Negado: Usuário não encontrado.');
    }

    if (!requiredRoles || requiredRoles.length === 0) {
      return true; // Nenhum papel exigido
    }

    if (requiredRoles.includes(usuario.role)) {
      return true;
    }

    throw new ForbiddenException(
      'Acesso Negado: Você não tem permissões suficientes para acessar este recurso.',
    );
  }
}
