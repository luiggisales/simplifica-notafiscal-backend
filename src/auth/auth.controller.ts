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
import { Role } from '@prisma/client';
import { Request } from 'express';
import { AuthService } from './auth.service';
import { IsPublic } from './decorators/is-public.decorator';
import { RoleDecorator } from './decorators/role.decorator';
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
    @Req() req: Request,
    @Res({ passthrough: true }) res,
  ) {
    // Verifica se o dispositivo foi enviado no body
    if (!loginDto.deviceId) {
      throw new BadRequestException('Device ID não fornecido');
    }

    // Chama o método login do AuthService, passando o response e loginDto
    return await this.authService.login(req, res, loginDto);
  }

  @Post('/logout')
  @UseGuards(PublicGuard) // Usa o PublicGuard para o logout
  async logout(@Req() request: Request, @Res({ passthrough: true }) res) {
    const deviceId =
      request.signedCookies[process.env.COOKIE_DEVICE_ID as string];
    const refreshToken =
      request.signedCookies[process.env.COOKIE_REFRESH_TOKEN as string];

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

    return await this.authService.logout(request, res, usuarioId, deviceId);
  }

  @Get('/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async getAuthenticatedUser(@Headers('authorization') authHeader: string) {
    // Extrai o token do cabeçalho
    const token = authHeader?.replace('Bearer ', '');

    if (!token) {
      throw new BadRequestException('Token não fornecido');
    }

    return this.authService.getAuthenticatedUser(token);
  }

  // Método para atualizar o access token com o refresh token
  @Get('/refresh-token')
  @UseGuards(RefreshTokenGuard) // Se necessário, pode usar um guard
  async refreshToken(@Req() request: Request, @Res({ passthrough: true }) res) {
    const refreshToken =
      request.signedCookies[process.env.COOKIE_REFRESH_TOKEN as string];
    const deviceId =
      request.signedCookies[process.env.COOKIE_DEVICE_ID as string];

    if (!refreshToken || !deviceId) {
      throw new BadRequestException(
        'Refresh Token e Device ID são obrigatórios.',
      );
    }

    // Chama o serviço para gerar o novo refresh token e access token
    return this.authService.refreshToken(request, res, refreshToken, deviceId);
  }

  @Get('/get-cookie')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  getCookie(@Req() req: Request) {
    const deviceId = req.signedCookies[process.env.COOKIE_DEVICE_ID as string];
    const refreshToken =
      req.signedCookies[process.env.COOKIE_REFRESH_TOKEN as string];

    return {
      deviceId,
      refreshToken,
    };
  }
}
