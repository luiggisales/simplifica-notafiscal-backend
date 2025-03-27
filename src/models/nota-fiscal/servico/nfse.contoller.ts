import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Role, Usuario } from '@prisma/client';
import { RoleDecorator } from 'src/auth/decorators/role.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/auth/guards/role.guard';
import { UsuarioDecorator } from '../decorator/usuario.decorator';
import { CreateNotaFiscalServicoDto } from '../dto/servico/create-nfs-e.dto';
import { FindAllNfseDto } from '../dto/servico/find-all-nfs-e.dto';
import { NotaFiscalUtilsService } from '../nota-fiscal.-utils.service';
import { NFSeService } from './nfse.service';

@Controller('nfse')
@UseGuards(JwtAuthGuard, RolesGuard)
export class NFSeController {
  constructor(
    private readonly nfseService: NFSeService,
    private readonly notafiscalUtilsService: NotaFiscalUtilsService,
  ) {}

  @Post()
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  @HttpCode(HttpStatus.CREATED)
  async createNFSe(
    @UsuarioDecorator() usuario: Usuario,
    @Body() createNotaFiscalServicoDto: CreateNotaFiscalServicoDto,
  ) {
    return await this.nfseService.create(usuario, createNotaFiscalServicoDto);
  }

  @Get()
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async findAllNFSe(
    @Query() query: FindAllNfseDto,
    @UsuarioDecorator() usuario: Usuario,
  ) {
    return await this.nfseService.findAll(query, usuario);
  }

  @Get(':id')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async getServicosPermitidos(@Param('id', ParseIntPipe) id: number) {
    return await this.nfseService.findOne(id);
  }

  @Get('validar')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async validar(
    @Query('chaveAcesso') chaveAcesso: string,
    @Query('codigoVerificacao') codigoVerificacao: string,
    @Res() res,
  ) {
    const resultado = await this.notafiscalUtilsService.validarNota(
      chaveAcesso,
      codigoVerificacao,
    );

    res.send(`
        <!DOCTYPE html>
        <html lang="pt-BR">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Validação de Nota Fiscal</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              display: flex;
              justify-content: center;
              align-items: center;
              height: 100vh;
              margin: 0;
              background-color: #f0f0f0;
            }
            .container {
              text-align: center;
              padding: 20px;
              background-color: white;
              border-radius: 8px;
              box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
            }
            h1 {
              color: ${resultado.valida ? '#28a745' : '#dc3545'};
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>${resultado.mensagem}</h1>
          </div>
        </body>
        </html>
      `);
  }
}
