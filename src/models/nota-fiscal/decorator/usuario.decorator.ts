import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UsuarioWithContribuinte } from 'src/types/usuario-with-contribuinte';

export const UsuarioDecorator = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user as UsuarioWithContribuinte;
  },
);
