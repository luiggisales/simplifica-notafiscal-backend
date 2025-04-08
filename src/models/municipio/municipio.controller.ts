import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Municipio, Role } from '@prisma/client';
import { RoleDecorator } from 'src/auth/decorators/role.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/auth/guards/role.guard';
import { CreateMunicipioDto } from './dto/create-municipio.dto';
import { MunicipioService } from './municipio.service';

@Controller('municipios')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MunicipioController {
  constructor(private readonly municipioService: MunicipioService) {}

  @Post()
  @RoleDecorator(Role.ADMIN, Role.GESTOR)
  async create(
    @Body() createMunicipioDto: CreateMunicipioDto,
  ): Promise<{ message: string; status: number; data: Municipio }> {
    const municipio = await this.municipioService.create(createMunicipioDto);
    return {
      message: 'Município criado com sucesso!',
      status: HttpStatus.CREATED,
      data: municipio,
    };
  }

  @Get()
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async findAll(): Promise<{
    message: string;
    status: number;
    data: Municipio[];
  }> {
    const municipios = await this.municipioService.findAll();
    return {
      message: 'Municípios recuperados com sucesso!',
      status: HttpStatus.OK,
      data: municipios,
    };
  }

  @Get(':id')
  @RoleDecorator(Role.ADMIN, Role.GESTOR)
  async findById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ message: string; status: number; data: Municipio }> {
    const municipio = await this.municipioService.findById(id);
    return {
      message: 'Município recuperado com sucesso!',
      status: HttpStatus.OK,
      data: municipio,
    };
  }

  @Get('codigo-ibge/:codigoIbge')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async findByCodigoIbge(
    @Param('codigoIbge') codigoIbge: string,
  ): Promise<{ message: string; status: number; data: Municipio }> {
    const municipio = await this.municipioService.findByCodigoIbge(codigoIbge);
    return {
      message: 'Município recuperado com sucesso!',
      status: HttpStatus.OK,
      data: municipio,
    };
  }
}
