import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsuarioService } from 'src/models/usuario/usuario.service';

@Injectable()
export class RefreshTokenGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private usuarioService: UsuarioService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const refreshToken = request.cookies
      ? request.cookies['refresh_token']
      : null; // Protege contra erro de undefined

    if (!refreshToken) {
      throw new UnauthorizedException('Refresh Token não fornecido.');
    }

    try {
      const payload = this.jwtService.verify(refreshToken);

      if (!payload || !payload.id) {
        throw new UnauthorizedException('Refresh Token inválido ou expirado.');
      }

      const dbUser = await this.usuarioService.findOne(payload.id);

      if (!dbUser || !dbUser.refresh_token) {
        throw new UnauthorizedException('Usuário não possui um Refresh Token.');
      }

      const isTokenValid = await bcrypt.compare(
        refreshToken,
        dbUser.refresh_token,
      );

      if (!isTokenValid) {
        throw new UnauthorizedException(
          'Refresh Token não corresponde ao usuário.',
        );
      }

      request['user'] = dbUser;

      return true;
    } catch (error) {
      console.log('Erro na validação do Refresh Token:', error.message);
      throw new UnauthorizedException('Refresh Token inválido ou expirado.');
    }
  }
}
