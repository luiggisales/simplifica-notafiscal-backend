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
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { IsPublic } from './decorators/is-public.decorator';
import { LoginRequestBody } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt.guard';
import { PublicGuard } from './guards/public.guard';
import { RefreshTokenGuard } from './guards/refresh-token.guard';
import { RolesGuard } from './guards/role.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly jwtService: JwtService,
  ) {}

  @Post('login')
  @IsPublic() // Isso deve garantir que a rota não precise de autenticação
  async login(
    @Body() loginDto: LoginRequestBody,
    @Res({ passthrough: true }) res,
  ) {
    // Verifica se o dispositivo foi enviado no body
    if (!loginDto.deviceId) {
      throw new BadRequestException('Device ID não fornecido');
    }

    // Chama o método login do AuthService, passando o response e loginDto
    return await this.authService.login(res, loginDto);
  }

  @Post('/logout')
  @UseGuards(PublicGuard) // Usa o PublicGuard para o logout
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const deviceId = request.cookies['device_id'];
    const refreshToken = request.cookies['refresh_token'];

    if (!refreshToken || !deviceId) {
      throw new UnauthorizedException(
        'Refresh Token e Device ID são obrigatórios.',
      );
    }

    // Decodifica o refresh token para obter o payload
    const payload = this.jwtService.decode(refreshToken);

    if (!payload?.id) {
      throw new UnauthorizedException('Refresh Token inválido.');
    }

    const usuarioId = payload.id;

    return await this.authService.logout(usuarioId, deviceId, res);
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

  // Método para atualizar o access token com o refresh token
  @Post('/refresh-token')
  @UseGuards(RefreshTokenGuard) // Se necessário, pode usar um guard
  async refreshToken(@Req() request: Request) {
    const refreshToken = request.cookies['refresh_token'];
    const deviceId = request.cookies['device_id'];

    if (!refreshToken || !deviceId) {
      throw new BadRequestException(
        'Refresh Token e Device ID são obrigatórios.',
      );
    }

    // Chama o serviço para gerar o novo refresh token e access token
    return this.authService.refreshToken(refreshToken, deviceId);
  }
}
