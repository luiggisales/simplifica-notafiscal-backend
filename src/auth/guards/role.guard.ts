import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Usuario } from '@prisma/client';
import { UsuarioService } from 'src/models/usuario/usuario.service';

interface AuthRequest extends Request {
  usuario: Usuario;
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private usuarioService: UsuarioService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const roles = this.reflector.get<string[]>('roles', context.getHandler());
    const request = context.switchToHttp().getRequest<AuthRequest>();

    if (request?.usuario) {
      const { id } = request.usuario;

      const usuario = await this.usuarioService.findOne(id);

      if (usuario && roles.includes(usuario?.role)) {
        // Aqui foi garantido que 'user' existe
        return true;
      }

      throw new ForbiddenException(
        'Acesso Negado: Você não tem permissões suficientes para acessar este recurso.',
      );
    }

    throw new ForbiddenException('Acesso Negado: Usuário não autenticado.');
  }
}
