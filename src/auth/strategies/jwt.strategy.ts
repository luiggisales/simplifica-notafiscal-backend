import { BadRequestException, Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Contribuinte } from '@prisma/client';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../prisma/prisma.service'; // Caso esteja utilizando Prisma

// Interface para o payload do JWT
export interface JwtPayload {
  id: number;
  email: string;
  role: string;
  e_contribuinte: boolean;
  contribuinte: Contribuinte | null;
  iat?: number;
  exp?: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), // Extrai o token do cabeçalho Authorization
      secretOrKey: process.env.JWT_SECRET || 'defaultSecretKey', // Define a chave secreta, se não estiver definida no .env, usa uma chave padrão
    });
  }

  // Valida o payload do JWT e retorna o usuário se ele existir
  async validate(payload: JwtPayload) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { id: payload.id },
      include: {
        contribuinte: true,
      },
    });
    if (!usuario) {
      throw new BadRequestException('Usuário não encontrado');
    }
    return usuario; // Retorna o usuário para ser utilizado nas rotas protegidas
  }
}
