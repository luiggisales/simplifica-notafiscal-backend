import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { RoleDecorator } from '../auth/decorators/role.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/role.guard';
import { CriarNotificacaoDto } from './dto/criar-notificacao.dto';
import { NotificacaoService } from './notificacao.service';

@Controller('notificacao')
@UseGuards(JwtAuthGuard, RolesGuard)
export class NotificacaoController {
  constructor(private readonly notificacaoService: NotificacaoService) {}

  @Post('contribuinte/:contribuinteId')
  @RoleDecorator(Role.ADMIN, Role.GESTOR)
  async criarNotificacao(
    @Param('contribuinteId', ParseIntPipe) contribuinteId: number,
    @Body() dto: CriarNotificacaoDto,
  ) {
    return this.notificacaoService.criarNotificacao(
      contribuinteId,
      dto.tipo,
      dto.mensagem,
    );
  }

  @Post('todos')
  @RoleDecorator(Role.ADMIN, Role.GESTOR)
  async criarNotificacaoParaTodos(@Body() dto: CriarNotificacaoDto) {
    return this.notificacaoService.criarNotificacaoParaTodos(
      dto.tipo,
      dto.mensagem,
    );
  }

  @Get('contribuinte/:contribuinteId')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async getNotificacoesContribuinte(
    @Param('contribuinteId', ParseIntPipe) contribuinteId: number,
  ) {
    return this.notificacaoService.getNotificacoesContribuinte(contribuinteId);
  }

  @Patch(':id/marcar-como-lida')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async marcarComoLida(@Param('id', ParseIntPipe) id: number) {
    return this.notificacaoService.marcarComoLida(id);
  }

  @Patch('contribuinte/:contribuinteId/marcar-todas-como-lidas')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async marcarTodasComoLida(
    @Param('contribuinteId', ParseIntPipe) contribuinteId: number,
  ) {
    return this.notificacaoService.marcarTodasComoLida(contribuinteId);
  }

  @Delete('remover/:id/')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async remover(@Param('id', ParseIntPipe) id: number) {
    return this.notificacaoService.remove(id);
  }
}
