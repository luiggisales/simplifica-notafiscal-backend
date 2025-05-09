import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { IsPublic } from 'src/auth/decorators/is-public.decorator';
import { RoleDecorator } from 'src/auth/decorators/role.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/auth/guards/role.guard';
import { CreatePlanoDto } from './dto/create-plano.dto';
import { PlanosService } from './planos.service';

@Controller('planos')
export class PlanosController {
  constructor(private readonly planosService: PlanosService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RoleDecorator(Role.ADMIN, Role.GESTOR)
  async create(@Body() createPlanoDto: CreatePlanoDto) {
    return await this.planosService.create(createPlanoDto);
  }

  @Get()
  @IsPublic()
  async findAll() {
    return await this.planosService.findAll();
  }

  @Get(':id')
  @IsPublic()
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.planosService.findOne(id);
  }
}
