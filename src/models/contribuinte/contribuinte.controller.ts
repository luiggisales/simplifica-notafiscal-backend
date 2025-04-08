import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { RoleDecorator } from 'src/auth/decorators/role.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/auth/guards/role.guard';
import { ContribuinteService } from './contribuinte.service';
import { CreateContribuinteDto } from './dto/create-contribuinte.dto';
import { UpdateContribuinteDto } from './dto/update-contribuinte.dto';

@Controller('contribuinte')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ContribuinteController {
  constructor(private readonly contribuinteService: ContribuinteService) {}

  @Post('/:usuarioId')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async create(
    @Param('usuarioId', ParseIntPipe) usuarioId: number,
    @Body() createContribuinteDto: CreateContribuinteDto,
  ) {
    return await this.contribuinteService.create(
      usuarioId,
      createContribuinteDto,
    );
  }

  @Get()
  @RoleDecorator(Role.ADMIN, Role.GESTOR)
  async findAll(
    @Query('page', ParseIntPipe) page: number = 1,
    @Query('pageSize', ParseIntPipe) pageSize: number = 10,
    @Query('search') search: string = '',
    @Query('uf') uf: string,
    @Query('bairro') bairro: string,
  ) {
    const filters: { [key: string]: any } = {};
    if (uf) filters.uf = uf;
    if (bairro) filters.bairro = bairro;

    return this.contribuinteService.findAll(page, pageSize, search, filters);
  }

  @Get(':id')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.contribuinteService.findOne(id);
  }

  @Patch(':id')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE) // Adiciona proteção
  async update(
    @Param('id', ParseIntPipe) id: number, // Ajusta pra usar ParseIntPipe
    @Body() updateContribuinteDto: UpdateContribuinteDto,
  ) {
    return await this.contribuinteService.update(id, updateContribuinteDto);
  }

  @Delete(':id')
  @RoleDecorator(Role.ADMIN, Role.GESTOR) // Apenas ADMIN e GESTOR podem deletar
  async remove(@Param('id', ParseIntPipe) id: number) {
    return await this.contribuinteService.remove(id);
  }
}
