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
import { Role, Usuario } from '@prisma/client';
import { RoleDecorator } from 'src/auth/decorators/role.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/auth/guards/role.guard';
import { UsuarioDecorator } from './decorator/usuario.decorator';
import { CreateNotaFiscalServicoDto } from './dto/create-nota-fiscal.dto';
import { UpdateNotaFiscalServicoDto } from './dto/update-nota-fiscal.dto';
import { NotaFiscalService } from './nota-fiscal.service';

@Controller('nota-fiscal')
@UseGuards(JwtAuthGuard, RolesGuard)
export class NotaFiscalController {
  constructor(private readonly notaFiscalService: NotaFiscalService) {}

  @Post('/servico')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async createNotaFiscalServico(
    @UsuarioDecorator() usuario: Usuario,
    @Body() createNotaFiscalServicoDto: CreateNotaFiscalServicoDto,
  ) {
    return await this.notaFiscalService.createNotaFiscalServico(
      usuario,
      createNotaFiscalServicoDto,
    );
  }

  @Get()
  @RoleDecorator(Role.ADMIN, Role.GESTOR)
  findAll() {
    return this.notaFiscalService.findAll();
  }

  @Get('/contribuinte/:id')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  findAllByContribuiteId(@Param('id', ParseIntPipe) id: number) {
    // Serve para buscar todas as nota fiscal de um contribuinte
    // Especifico para tela de historico de notas emitidas do contribuinte
    // return this.notaFiscalService.findAllByContribuiteId(id);
    return id;
  }

  @Get(':id')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.notaFiscalService.findOne(id);
  }

  @Patch(':id')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateNotaFiscalServicoDto: UpdateNotaFiscalServicoDto,
  ) {
    return this.notaFiscalService.updateNotaFiscalServico(
      id,
      updateNotaFiscalServicoDto,
    );
  }

  @Delete(':id')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.notaFiscalService.remove(id);
  }
}
