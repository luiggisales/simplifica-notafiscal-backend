import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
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
import { UsuarioWithContribuinte } from 'src/types/usuario-with-contribuinte';
import { UsuarioDecorator } from '../nota-fiscal/decorator/usuario.decorator';
import { AsaasWebhook } from './dto/asaas-webhook.dto';
import { CreatePagamentoDto } from './dto/create-pagamento.dto';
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
  ) {
    return await this.pagamentoService.getMySubscriptions(usuario);
  }

  @Delete('cancelar-assinatura/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RoleDecorator(Role.CONTRIBUINTE)
  async cancelSubscription(@Param('id', ParseIntPipe) id: number) {
    return await this.pagamentoService.cancelSubscription(id);
  }

  @Get('historico-assinaturas')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RoleDecorator(Role.CONTRIBUINTE)
  async getMySubscriptionsHistory(
    @UsuarioDecorator() usuario: UsuarioWithContribuinte,
  ) {
    return await this.pagamentoService.getMySubscriptionsHistory(usuario);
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

  @IsPublic()
  @Post('webhook')
  async handleWebhook(
    @Body() body: AsaasWebhook,
    @Headers('asaas-access-token') access_token: string,
  ) {
    return await this.pagamentoService.handleWebhook(body, access_token);
  }
}
