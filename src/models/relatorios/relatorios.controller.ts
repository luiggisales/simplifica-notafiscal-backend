import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role, Usuario } from '@prisma/client';
import { RoleDecorator } from 'src/auth/decorators/role.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/auth/guards/role.guard';
import { UsuarioDecorator } from '../nota-fiscal/decorator/usuario.decorator';
import { RelatorioNotasDto } from './dto/relatorio-notas.dto';
import { RelatoriosService } from './relatorios.service';

@ApiTags('Relatórios')
@Controller('relatorios')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class RelatoriosController {
  constructor(private readonly relatoriosService: RelatoriosService) {}

  @Get('notas-emitidas/contribuinte/:contribuinteId')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async getNotasEmitidas(
    @Param('contribuinteId', ParseIntPipe) contribuinteId: number,
    @Query() query: RelatorioNotasDto,
    @UsuarioDecorator() usuario: Usuario,
  ) {
    return this.relatoriosService.getNotasEmitidas(
      {
        ...query,
        usuario,
      },
      contribuinteId,
    );
  }
}
