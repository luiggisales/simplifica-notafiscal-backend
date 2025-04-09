/* eslint-disable @typescript-eslint/no-unsafe-return */
import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { RoleDecorator } from '../auth/decorators/role.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/role.guard';
import { NotificacaoService } from './notificacao.service';

@Controller('notificacao')
@UseGuards(JwtAuthGuard, RolesGuard)
export class NotificacaoController {
  constructor(private readonly notificacaoService: NotificacaoService) {}

  @Get('contribuinte/:contribuinteId')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async getNotificacoes(
    @Param('contribuinteId', ParseIntPipe) contribuinteId: number,
  ) {
    return this.notificacaoService.getNotificacoes(contribuinteId);
  }

  @Patch(':id/marcar-como-lida')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async marcarComoLida(@Param('id', ParseIntPipe) id: number) {
    return this.notificacaoService.marcarComoLida(id);
  }
}
