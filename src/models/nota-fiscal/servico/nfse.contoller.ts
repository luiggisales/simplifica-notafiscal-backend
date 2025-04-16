/* eslint-disable @typescript-eslint/no-unsafe-return */
import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AlertaFaturamento, Role } from '@prisma/client';
import { RoleDecorator } from 'src/auth/decorators/role.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/auth/guards/role.guard';
import { UsuarioWithContribuinte } from 'src/types/usuario-with-contribuinte';
import { UsuarioDecorator } from '../decorator/usuario.decorator';
import { NotaFiscalUtilsService } from '../nota-fiscal-utils.service';
import { CreateNotaFiscalServicoDto } from './dto/servico/create-nfs-e.dto';
import { FindAllNfseDto } from './dto/servico/find-all-nfs-e.dto';
import { FindAllNfseHistoricoDto } from './dto/servico/find-all-nfse-historico.dto';
import { NFSeService } from './nfse.service';

@Controller('nfse')
@UseGuards(JwtAuthGuard, RolesGuard)
export class NFSeController {
  constructor(
    private readonly nfseService: NFSeService,
    private readonly notaFiscalUtilsService: NotaFiscalUtilsService,
  ) {}

  @Post()
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  @HttpCode(HttpStatus.CREATED)
  async createNFSe(
    @UsuarioDecorator() usuario: UsuarioWithContribuinte,
    @Body() createNotaFiscalServicoDto: CreateNotaFiscalServicoDto,
  ) {
    return await this.nfseService.create(usuario, createNotaFiscalServicoDto);
  }

  @Get()
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async findAllNFSe(
    @Query() query: FindAllNfseDto,
    @UsuarioDecorator() usuario: UsuarioWithContribuinte,
  ) {
    return await this.nfseService.findAll(query, usuario);
  }

  @Get('contribuinte/:contribuinteId')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async findAllNfseContribuinte(
    @Param('contribuinteId', ParseIntPipe) contribuinteId: number,
    @Query() query: FindAllNfseDto,
    @UsuarioDecorator() usuario: UsuarioWithContribuinte,
  ) {
    return await this.nfseService.findAllNfseContribuinte(
      contribuinteId,
      query,
      usuario,
    );
  }

  @Get('contribuinte/:contribuinteId/chave-acesso/:chaveAcesso')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async findByChaveAcesso(
    @Param('contribuinteId', ParseIntPipe) contribuinteId: number,
    @Param('chaveAcesso') chaveAcesso: string,
    @UsuarioDecorator() usuario: UsuarioWithContribuinte,
  ) {
    return await this.nfseService.findByChaveAcesso(
      contribuinteId,
      chaveAcesso,
      usuario,
    );
  }

  @Get('contribuinte/:id/historico')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async findAllNfseContribuinteHistorico(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: FindAllNfseHistoricoDto,
    @UsuarioDecorator() usuario: UsuarioWithContribuinte,
  ) {
    return await this.nfseService.findAllNfseContribuinteHistorico(
      id,
      query,
      usuario,
    );
  }

  @Patch('contribuinte/:id/cancelar/:chaveAcesso')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async cancelNFSe(
    @Param('id', ParseIntPipe) id: number,
    @Param('chaveAcesso') chaveAcesso: string,
    @UsuarioDecorator() usuario: UsuarioWithContribuinte,
  ) {
    return await this.nfseService.cancelNFSe(id, chaveAcesso, usuario);
  }

  @Get('contribuinte/:id/resumo')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async getNfseResumo(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioDecorator() usuario: UsuarioWithContribuinte,
    @Query('month', new ParseIntPipe({ optional: true })) month?: number,
    @Query('year', new ParseIntPipe({ optional: true })) year?: number,
  ) {
    return await this.nfseService.getNfseResumo(id, { month, year }, usuario);
  }

  @Get('servicos-permitidos')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async getServicosPermitidos(
    @UsuarioDecorator() usuario: UsuarioWithContribuinte,
    @Query('search') search?: string,
  ) {
    return await this.notaFiscalUtilsService.getServicosPermitidos(
      usuario,
      search,
    );
  }

  @Get('validar')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async validar(
    @Query('chaveAcesso') chaveAcesso: string,
    @Query('codigoVerificacao') codigoVerificacao: string,
    @Res() res,
  ) {
    const resultado = await this.notaFiscalUtilsService.validarNota(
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

  @Get('alerta-faturamento/contribuinte/:contribuinteId/')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async getAlertasFaturamento(
    @Param('contribuinteId', ParseIntPipe) contribuinteId: number,
    @Query('page', new ParseIntPipe({ optional: true })) page: number = 1,
    @Query('limit', new ParseIntPipe({ optional: true })) limit: number = 10,
    @UsuarioDecorator() usuario: UsuarioWithContribuinte,
  ): Promise<{ alertas: AlertaFaturamento[]; total: number }> {
    return await this.nfseService.getAlertasFaturamento(
      contribuinteId,
      usuario,
      page,
      limit,
    );
  }

  @Patch('alerta-faturamento/:alertaId/marcar-como-lido')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async marcarAlertaFaturamentoLido(
    @Param('alertaId', ParseIntPipe) alertaId: number,
    @UsuarioDecorator() usuario: UsuarioWithContribuinte,
  ) {
    return await this.nfseService.marcarAlertaFaturamentoLido(
      alertaId,
      usuario,
    );
  }

  @Get('faturamento/:contribuinteId')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async getFaturamento(
    @Param('contribuinteId', ParseIntPipe) contribuinteId: number,
    @UsuarioDecorator() usuario: UsuarioWithContribuinte,
  ) {
    return this.nfseService.getFaturamentoUltimos12Meses(
      contribuinteId,
      usuario,
    );
  }

  @Get('faturamento-anual/contribuinte/:contribuinteId/')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async getFaturamentoAnual(
    @Param('contribuinteId', ParseIntPipe) contribuinteId: number,
    @UsuarioDecorator() usuario: UsuarioWithContribuinte,
    @Query('ano', new ParseIntPipe({ optional: true })) ano?: number,
  ) {
    const anoConsulta = ano || new Date().getFullYear();
    return this.nfseService.getFaturamentoAnual(
      contribuinteId,
      usuario,
      anoConsulta,
    );
  }

  @Get(':id')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.nfseService.findOne(id);
  }
}
