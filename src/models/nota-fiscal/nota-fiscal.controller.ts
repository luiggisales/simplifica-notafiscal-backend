import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Role, Usuario } from '@prisma/client';
import { RoleDecorator } from 'src/auth/decorators/role.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/auth/guards/role.guard';
import { UsuarioDecorator } from './decorator/usuario.decorator';
import { CreateNotaFiscalServicoDto } from './dto/servico/create-nfs-e.dto';
import { FindAllNfseDto } from './dto/servico/find-all-nfs-e.dto';
import { NFSeService } from './servico/nfs-s.service';

@Controller('nota-fiscal')
@UseGuards(JwtAuthGuard, RolesGuard)
export class NotaFiscalController {
  constructor(private readonly nfseService: NFSeService) {}

  @Post('/servico')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async createNFSe(
    @UsuarioDecorator() usuario: Usuario,
    @Body() createNotaFiscalServicoDto: CreateNotaFiscalServicoDto,
  ) {
    return await this.nfseService.create(usuario, createNotaFiscalServicoDto);
  }

  @Get('/servico')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async findAllNFSe(
    @Query() query: FindAllNfseDto,
    @UsuarioDecorator() usuario: Usuario,
  ) {
    return await this.nfseService.findAll(query, usuario);
  }

  @Get('/servico/:id')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async getServicosPermitidos(@Param('id', ParseIntPipe) id: number) {
    return await this.nfseService.findOne(id);
  }
}
