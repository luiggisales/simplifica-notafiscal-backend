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
export class ContribuinteController {
  constructor(private readonly contribuinteService: ContribuinteService) {}

  @Post('/:usuarioId')
  @UseGuards(JwtAuthGuard, RolesGuard)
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
  @UseGuards(JwtAuthGuard, RolesGuard)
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
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.contribuinteService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateContribuinteDto: UpdateContribuinteDto,
  ) {
    return this.contribuinteService.update(+id, updateContribuinteDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.contribuinteService.remove(+id);
  }
}
