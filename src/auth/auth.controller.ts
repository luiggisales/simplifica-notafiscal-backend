import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Usuario } from '@prisma/client';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { IsPublic } from './decorators/is-public.decorator';
import { LoginRequestBody } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt.guard';
import { RefreshTokenGuard } from './guards/refresh-token.guard';
import { RolesGuard } from './guards/role.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly jwtService: JwtService,
    private readonly authService: AuthService,
  ) {}

  @Post('login')
  @IsPublic()
  async login(
    @Body() loginDto: LoginRequestBody,
    @Res({ passthrough: true }) res,
  ) {
    return await this.authService.login(res, loginDto);
  }

  @Post('/logout')
  @UseGuards(JwtAuthGuard)
  async logout(
    @Req() request: Request & { usuario?: Usuario },
    @Res({ passthrough: true }) res: Response,
  ) {
    const usuarioId = request.usuario?.id;
    console.log(usuarioId);

    if (!usuarioId) {
      throw new UnauthorizedException('Usuário não autenticado.');
    }

    return await this.authService.logout(usuarioId, res);
  }

  @Get('/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getAuthenticatedUser(@Headers('authorization') authHeader: string) {
    // Extrai o token do cabeçalho
    const token = authHeader?.replace('Bearer ', '');

    if (!token) {
      throw new BadRequestException('Token não fornecido');
    }

    return this.authService.getAuthenticatedUser(token);
  }

  @Post('/refresh-token')
  @UseGuards(RefreshTokenGuard)
  async refreshToken(@Req() request: Request) {
    const refreshToken = request.cookies['refresh_token'];

    if (!refreshToken) {
      throw new BadRequestException('Refresh Token não fornecido');
    }

    return this.authService.generateRefreshToken(refreshToken);
  }
}
