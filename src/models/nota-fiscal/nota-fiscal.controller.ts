import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { Role, Usuario } from '@prisma/client';
import { RoleDecorator } from 'src/auth/decorators/role.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/auth/guards/role.guard';
import { UsuarioDecorator } from './decorator/usuario.decorator';
import { CreateNotaFiscalServicoDto } from './dto/servico/create-nfs-e.dto';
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

  @Get('/servico-perimitidos')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async getServicosPermitidos(
    @UsuarioDecorator() usuario: Usuario,
    @Body() createNotaFiscalServicoDto: CreateNotaFiscalServicoDto,
  ) {
    return await this.nfseService.create(usuario, createNotaFiscalServicoDto);
  }
}
