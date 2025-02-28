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
  @UseGuards(JwtAuthGuard)
  async logout(
    @Req() request: Request & { usuario?: Usuario },
    @Res({ passthrough: true }) res: Response,
    @Body() deviceId: string,
  ) {
    const usuarioId = request.usuario?.id;
    console.log(usuarioId);

    if (!usuarioId) {
      throw new UnauthorizedException('Usuário não autenticado.');
    }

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

    if (!refreshToken) {
      throw new BadRequestException('Refresh Token não fornecido');
    }

    // Obtemos o deviceId do banco com o refresh token
    const { deviceId } =
      await this.authService.getDeviceIdByRefreshToken(refreshToken);

    if (!deviceId) {
      throw new BadRequestException(
        'Device ID não encontrado associado ao Refresh Token',
      );
    }

    // Chama o serviço para gerar o novo refresh token e access token
    return this.authService.refreshToken(refreshToken, deviceId);
  }
}
