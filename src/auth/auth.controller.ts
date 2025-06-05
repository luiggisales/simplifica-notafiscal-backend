/* eslint-disable @typescript-eslint/no-unsafe-return */
import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Render,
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
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginRequestBody } from './dto/login.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { JwtAuthGuard } from './guards/jwt.guard';
import { RefreshTokenGuard } from './guards/refresh-token.guard';
import { RolesGuard } from './guards/role.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly jwtService: JwtService,
  ) {}

  @Post('login')
  @IsPublic()
  async login(
    @Body() loginDto: LoginRequestBody,
    @Req() req: Request,
    @Res({ passthrough: true }) res,
  ) {
    if (!loginDto.deviceId) {
      throw new BadRequestException('Device ID não fornecido');
    }

    return await this.authService.login(req, res, loginDto);
  }

  @Post('/logout')
  @UseGuards(JwtAuthGuard)
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) res,
    @Body()
    body: { refreshToken?: string; deviceId?: string; accessToken?: string }, // Adiciona corpo da requisição
    @Headers('authorization') authHeader: string,
  ) {
    const deviceId =
      body.deviceId ||
      request.signedCookies[process.env.COOKIE_DEVICE_ID as string];
    const refreshToken =
      body.refreshToken ||
      request.signedCookies[process.env.COOKIE_REFRESH_TOKEN as string];
    const accessToken = body.accessToken || authHeader?.replace('Bearer ', '');

    if (!refreshToken || !deviceId || !accessToken) {
      throw new UnauthorizedException(
        'Access Token, Refresh Token e Device ID são obrigatórios.',
      );
    }

    const payload = this.jwtService.decode(refreshToken);

    if (!payload?.id) {
      throw new UnauthorizedException('Refresh Token inválido.');
    }

    const usuarioId = payload.id;

    return await this.authService.logout(
      request,
      res,
      usuarioId,
      deviceId,
      accessToken,
      refreshToken,
    );
  }

  @Get('/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async getAuthenticatedUser(@Headers('authorization') authHeader: string) {
    const token = authHeader?.replace('Bearer ', '');

    if (!token) {
      throw new BadRequestException('Token não fornecido');
    }

    return this.authService.getAuthenticatedUser(token);
  }

  @Post('/refresh-token')
  @UseGuards(RefreshTokenGuard)
  async refreshToken(
    @Req() request: Request,
    @Res({ passthrough: true }) res,
    @Body() body: { refreshToken: string; deviceId: string },
  ) {
    const isMobile = request.headers['x-client-type'] === 'mobile';

    if (isMobile) {
      const { refreshToken, deviceId } = body;
      console.log('Received body:', { refreshToken, deviceId }); // Log pra depuração

      if (!refreshToken || !deviceId) {
        throw new BadRequestException(
          'Refresh Token e Device ID são obrigatórios para mobile.',
        );
      }

      return this.authService.refreshToken(
        request,
        res,
        refreshToken,
        deviceId,
      );
    }

    const refreshToken =
      request.signedCookies[process.env.COOKIE_REFRESH_TOKEN as string];
    const deviceId =
      request.signedCookies[process.env.COOKIE_DEVICE_ID as string];

    if (!refreshToken || !deviceId) {
      throw new BadRequestException(
        'Refresh Token e Device ID são obrigatórios nos cookies.',
      );
    }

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

  @Get('confirm-email')
  @Render('email-confirmado')
  @IsPublic()
  async confirmEmail(@Query('token') token: string) {
    if (!token) {
      throw new BadRequestException('Token de verificação não fornecido');
    }

    return await this.authService.confirmEmail(token);
  }

  @Delete('delete-account')
  @UseGuards(JwtAuthGuard)
  async deleteAccount(@Req() request, @Res({ passthrough: true }) res) {
    const userId = request?.user?.id;
    if (!userId) {
      throw new UnauthorizedException('Usuário não autenticado');
    }

    return await this.authService.softDeleteUser(userId, res);
  }

  @Post('recover-account/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RoleDecorator(Role.ADMIN)
  async recoverAccount(@Param('id', ParseIntPipe) id: number) {
    return await this.authService.recoverUser(id);
  }

  // Novo endpoint para iniciar a recuperação de senha
  @Post('forgot-password')
  @IsPublic()
  async forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
    return await this.authService.initiatePasswordReset(
      forgotPasswordDto.email,
    );
  }

  // Novo endpoint para renderizar o formulário de redefinição de senha
  @Get('reset-password')
  @Render('resetar-senha')
  @IsPublic()
  async renderResetPassword(
    @Query('token') token: string,
    @Query('success') success: string,
  ) {
    return await this.authService.renderResetPassword(token, success);
  }

  // Novo endpoint para processar a redefinição de senha
  @Post('reset-password')
  @IsPublic()
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto, @Res() res) {
    try {
      await this.authService.resetPassword(resetPasswordDto);
      return res.redirect(
        `/api/auth/reset-password?token=${resetPasswordDto.token}&success=true`,
      );
    } catch (error) {
      return res.redirect(
        `/api/auth/reset-password?token=${resetPasswordDto.token}&error=${encodeURIComponent(error.message)}`,
      );
    }
  }
}
