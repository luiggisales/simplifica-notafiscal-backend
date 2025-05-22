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
  Render,
  UseGuards,
} from '@nestjs/common';
import { AlertaFaturamento, Role } from '@prisma/client';
import { IsPublic } from 'src/auth/decorators/is-public.decorator';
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
export class NFSeController {
  constructor(
    private readonly nfseService: NFSeService,
    private readonly notaFiscalUtilsService: NotaFiscalUtilsService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  @HttpCode(HttpStatus.CREATED)
  async createNFSe(
    @UsuarioDecorator() usuario: UsuarioWithContribuinte,
    @Body() createNotaFiscalServicoDto: CreateNotaFiscalServicoDto,
  ) {
    return await this.nfseService.create(usuario, createNotaFiscalServicoDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async findAllNFSe(
    @Query() query: FindAllNfseDto,
    @UsuarioDecorator() usuario: UsuarioWithContribuinte,
  ) {
    return await this.nfseService.findAll(query, usuario);
  }

  @Get('contribuinte/:contribuinteId')
  @UseGuards(JwtAuthGuard, RolesGuard)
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
  @UseGuards(JwtAuthGuard, RolesGuard)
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
  @UseGuards(JwtAuthGuard, RolesGuard)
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
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async cancelNFSe(
    @Param('id', ParseIntPipe) id: number,
    @Param('chaveAcesso') chaveAcesso: string,
    @UsuarioDecorator() usuario: UsuarioWithContribuinte,
  ) {
    return await this.nfseService.cancelNFSe(id, chaveAcesso, usuario);
  }

  @Get('contribuinte/:id/resumo')
  @UseGuards(JwtAuthGuard, RolesGuard)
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
  @UseGuards(JwtAuthGuard, RolesGuard)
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
  @Render('validar-nota')
  @IsPublic()
  async validar(
    @Query('chaveAcesso') chaveAcesso: string,
    @Query('codigoVerificacao') codigoVerificacao: string,
  ) {
    const resultado = await this.notaFiscalUtilsService.validarNota(
      chaveAcesso,
      codigoVerificacao,
    );
    return {
      valida: resultado.valida,
      frontendUrl: resultado.frontendUrl,
      mensagem: resultado.mensagem,
    };
  }

  @Get('alerta-faturamento/contribuinte/:contribuinteId/')
  @UseGuards(JwtAuthGuard, RolesGuard)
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
  @UseGuards(JwtAuthGuard, RolesGuard)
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
  @UseGuards(JwtAuthGuard, RolesGuard)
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
  @UseGuards(JwtAuthGuard, RolesGuard)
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
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.nfseService.findOne(id);
  }

  @Get('contribuinte/:contribuinteId/limite-uso')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getLimitUsage(
    @Param('contribuinteId', ParseIntPipe) contribuinteId: number,
    @UsuarioDecorator() usuario: UsuarioWithContribuinte,
  ) {
    return this.nfseService.getLimitUsage(contribuinteId, usuario);
  }
}
