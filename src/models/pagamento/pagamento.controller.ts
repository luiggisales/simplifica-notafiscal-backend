import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { IsPublic } from 'src/auth/decorators/is-public.decorator';
import { RoleDecorator } from 'src/auth/decorators/role.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/auth/guards/role.guard';
import { UsuarioWithContribuinte } from 'src/types/usuario-with-contribuinte';
import { UsuarioDecorator } from '../nota-fiscal/decorator/usuario.decorator';
import { AsaasWebhook } from './dto/asaas-webhook.dto';
import { CreatePagamentoDto } from './dto/create-pagamento.dto';
import { GetMySubscriptionsQueryDto } from './dto/get-my-subscriptions.dto';
import { UpdateAssinaturaDto } from './dto/update-assinatura.dto';
import { UpdateCartaoDto } from './dto/update-cartao.dto';
import { PagamentoService } from './pagamento.service';

@Controller('pagamento')
export class PagamentoController {
  constructor(private readonly pagamentoService: PagamentoService) {}

  @Post('criar-assinatura')
  @IsPublic()
  async create(@Body() createPagamentoDto: CreatePagamentoDto) {
    return await this.pagamentoService.create(createPagamentoDto);
  }

  @Get('minhas-assinaturas')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RoleDecorator(Role.CONTRIBUINTE)
  async getMySubscriptions(
    @UsuarioDecorator() usuario: UsuarioWithContribuinte,
    @Query() query: GetMySubscriptionsQueryDto,
  ) {
    return await this.pagamentoService.getMySubscriptions(usuario, query);
  }

  @Get('minha-assinatura')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RoleDecorator(Role.CONTRIBUINTE)
  async getMySubscription(
    @UsuarioDecorator() usuario: UsuarioWithContribuinte,
  ) {
    return await this.pagamentoService.getMySubscription(usuario);
  }

  @Delete('cancelar-assinatura/:asaasId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RoleDecorator(Role.CONTRIBUINTE)
  async cancelSubscription(@Param('asaasId') asaasId: string) {
    return await this.pagamentoService.cancelSubscription(asaasId);
  }

  @Get('historico-pagamentos')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RoleDecorator(Role.CONTRIBUINTE)
  async getMySubscriptionsHistory(
    @UsuarioDecorator() usuario: UsuarioWithContribuinte,
  ) {
    return await this.pagamentoService.getMySubscriptionsHistory(usuario);
  }

  @Put('atualizar-assinatura')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RoleDecorator(Role.CONTRIBUINTE)
  async updateSubscription(
    @UsuarioDecorator() usuario: UsuarioWithContribuinte,
    @Body() dto: UpdateAssinaturaDto,
  ) {
    return await this.pagamentoService.updateSubscription(usuario, dto);
  }

  @Post('atualizar-cartao/:asaasId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RoleDecorator(Role.CONTRIBUINTE)
  async updateCreditCard(
    @Param('asaasId') asaasId: string,
    @Body() dto: UpdateCartaoDto,
  ) {
    return await this.pagamentoService.updateCreditCard(asaasId, dto);
  }

  @Get('status-assinatura/:asaasId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RoleDecorator(Role.CONTRIBUINTE)
  async getSubscriptionStatus(@Param('asaasId') asaasId: string) {
    return await this.pagamentoService.getSubscriptionStatus(asaasId);
  }

  @IsPublic()
  @Post('webhook')
  async handleWebhook(
    @Body() body: AsaasWebhook,
    @Headers('asaas-access-token') access_token: string,
  ) {
    return await this.pagamentoService.handleWebhook(body, access_token);
  }
}
