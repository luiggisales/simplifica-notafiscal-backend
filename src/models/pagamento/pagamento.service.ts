/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-enum-comparison */
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma, StatusAssinatura } from '@prisma/client';
import axios from 'axios';
import { PrismaService } from 'src/prisma/prisma.service';
import { ContribuinteWithUsuario } from 'src/types/contribuinte-with-usuario';
import { UsuarioWithContribuinte } from 'src/types/usuario-with-contribuinte';
import { formartCpfCnpj } from '../utils/format';
import { safeDate } from '../utils/safe-data';
import { AsaasWebhook, SubscriptionDto } from './dto/asaas-webhook.dto';
import { CreatePagamentoDto } from './dto/create-pagamento.dto';
import { GetMySubscriptionsQueryDto } from './dto/get-my-subscriptions.dto';
import { UpdateAssinaturaDto } from './dto/update-assinatura.dto';
import { UpdateCartaoDto } from './dto/update-cartao.dto';
import { PaginatedSubscriptionsResponse } from './interfaces/subscriptions.interface';

// Interface para tipar os dados de pagamento retornados pela API do Asaas
interface AsaasPayment {
  id: string;
  status: string;
  subscription?: string;
  createdAt: string;
  updatedAt: string;
  bankSlipUrl?: string;
  pixQrCode?: { payload: string; expirationDate: string };
  invoiceUrl?: string;
  creditCardStatus?: string;
}
@Injectable()
export class PagamentoService {
  private readonly baseUrl: string;
  private readonly webhookToken: string;
  private readonly apiKey: string;
  private readonly logger = new Logger(PagamentoService.name);

  // Definir paymentSuccessStatuses como uma propriedade estática da classe
  private static readonly paymentSuccessStatuses: string[] = [
    'CONFIRMED',
    'RECEIVED',
    'CAPTURED',
  ];

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const sandbox = this.config.get('ASAAS_SANDBOX') === 'true';
    this.baseUrl = sandbox
      ? 'https://api-sandbox.asaas.com/v3'
      : 'https://api.asaas.com/v3';
    this.webhookToken = this.config.get<string>('ASAAS_WEBHOOK_TOKEN')!;
    this.apiKey = this.config.get<string>('ASAAS_API_KEY')!;
  }

  private get axiosHeaders() {
    return {
      headers: {
        access_token: this.apiKey,
        'Content-Type': 'application/json',
        'User-Agent': 'Simplifica Nota Fiscal',
      },
    };
  }

  private isAssinaturaGratuita(asaasId: string): boolean {
    return asaasId.startsWith('GRATUITO-');
  }

  private async ensureClienteAsaas(
    contribuinte: ContribuinteWithUsuario,
    forceCreateForPaidPlan: boolean = false,
  ): Promise<ContribuinteWithUsuario> {
    const customerId = contribuinte.asaasCustomerId;

    if (forceCreateForPaidPlan && this.isAssinaturaGratuita(customerId || '')) {
      this.logger.log(
        `CustomerId ${customerId} é gratuito, mas plano é pago. Criando cliente real no Asaas...`,
      );
      return this.criarClienteAsaas(contribuinte);
    }

    if (this.isAssinaturaGratuita(customerId || '')) {
      this.logger.log(
        `Ignorando verificação no Asaas para customerId gratuito: ${customerId}`,
      );
      return contribuinte;
    }

    if (customerId) {
      try {
        const response = await axios.get(
          `${this.baseUrl}/customers/${customerId}`,
          this.axiosHeaders,
        );
        const clienteData = response.data;

        if (clienteData.deleted === true) {
          this.logger.warn(
            `Cliente Asaas ${customerId} está marcado como deletado. Recriando cliente no Asaas...`,
          );

          await this.prisma.contribuinte.update({
            where: { id: contribuinte.id },
            data: { asaasCustomerId: null },
          });

          return this.criarClienteAsaas(contribuinte);
        }

        this.logger.log(`Cliente Asaas ${customerId} encontrado e válido.`);
        return contribuinte;
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 404) {
          this.logger.warn(
            `Cliente Asaas ${customerId} não encontrado (404). Recriando cliente no Asaas...`,
          );

          await this.prisma.contribuinte.update({
            where: { id: contribuinte.id },
            data: { asaasCustomerId: null },
          });

          return this.criarClienteAsaas(contribuinte);
        }
        this.logger.error(`Erro ao validar cliente Asaas: ${error.message}`);
        throw new BadRequestException(
          `Erro ao validar cliente Asaas: ${error.message}`,
        );
      }
    }

    this.logger.log(
      `Nenhum cliente Asaas existente. Criando novo cliente para contribuinte ${contribuinte.id}.`,
    );
    return this.criarClienteAsaas(contribuinte);
  }

  private async criarClienteAsaas(
    contribuinte: ContribuinteWithUsuario,
  ): Promise<ContribuinteWithUsuario> {
    try {
      // Passo 1: Verificar se já existe um cliente no Asaas com o mesmo cpfCnpj
      this.logger.log(
        `Verificando se já existe cliente no Asaas para o CPF/CNPJ ${contribuinte.cnpj_cpf}...`,
      );
      const response = await axios.get(`${this.baseUrl}/customers`, {
        params: { cpfCnpj: contribuinte.cnpj_cpf },
        ...this.axiosHeaders,
      });

      const clientesExistentes = response.data.data || [];
      const clienteExistente = clientesExistentes.find(
        (cliente: any) => !cliente.deleted, // Ignorar clientes deletados
      );

      let customerId: string;

      if (clienteExistente) {
        this.logger.log(
          `Cliente existente encontrado no Asaas para CPF/CNPJ ${contribuinte.cnpj_cpf}: ${clienteExistente.id}`,
        );
        customerId = clienteExistente.id;
      } else {
        this.logger.log(
          `Nenhum cliente existente encontrado para CPF/CNPJ ${contribuinte.cnpj_cpf}. Criando novo cliente...`,
        );
        const { data } = await axios.post(
          `${this.baseUrl}/customers`,
          {
            name: contribuinte.nome,
            email: contribuinte.Usuario?.email,
            cpfCnpj: contribuinte.cnpj_cpf,
          },
          this.axiosHeaders,
        );
        customerId = data.id;
        this.logger.log(`Novo cliente Asaas criado com ID: ${customerId}`);
      }

      // Passo 2: Atualizar o contribuinte com o customerId (existente ou novo)
      const updatedContribuinte = await this.prisma.contribuinte.update({
        where: { id: contribuinte.id },
        include: { Usuario: true },
        data: { asaasCustomerId: customerId },
      });

      // Passo 3: Verificar se a atualização foi bem-sucedida
      const verificaContribuinte = await this.prisma.contribuinte.findUnique({
        where: { id: contribuinte.id },
      });
      if (verificaContribuinte?.asaasCustomerId !== customerId) {
        throw new Error(
          'Falha ao atualizar asaasCustomerId no banco de dados.',
        );
      }

      return updatedContribuinte;
    } catch (error) {
      this.logger.error(
        `Erro ao criar ou buscar cliente no Asaas: ${error.message}`,
      );
      throw new BadRequestException(
        `Erro ao criar ou buscar cliente no Asaas: ${
          axios.isAxiosError(error)
            ? error.response?.data?.errors?.[0]?.description || error.message
            : error.message
        }`,
      );
    }
  }

  private async criarAssinatura(
    customerId: string,
    billingType: string,
    value: number,
    retryOnClientRemoved: boolean = true,
  ) {
    try {
      this.logger.log(
        `Tentando criar assinatura para o customerId: ${customerId} com billingType: ${billingType}`,
      );
      const { data } = await axios.post(
        `${this.baseUrl}/subscriptions`,
        {
          customer: customerId,
          billingType,
          cycle: 'MONTHLY',
          value,
          nextDueDate: new Date().toISOString().split('T')[0],
          description: 'Assinatura mensal do sistema',
        },
        this.axiosHeaders,
      );

      this.logger.log(`Assinatura criada com sucesso: ${data.id}`);
      return data;
    } catch (error) {
      this.logger.error(`Erro ao criar assinatura: ${error.message}`);
      if (
        axios.isAxiosError(error) &&
        error.response?.data?.errors?.[0]?.description.includes(
          'cliente removido',
        ) &&
        retryOnClientRemoved
      ) {
        this.logger.warn(
          `Cliente ${customerId} foi removido. Forçando recriação do cliente...`,
        );

        const contribuinte = await this.prisma.contribuinte.findUnique({
          where: { asaasCustomerId: customerId },
          include: { Usuario: true },
        });

        if (!contribuinte) {
          throw new NotFoundException(
            'Contribuinte associado ao customerId não encontrado.',
          );
        }

        await this.prisma.contribuinte.update({
          where: { id: contribuinte.id },
          data: { asaasCustomerId: null },
        });

        const contribuinteAtualizado =
          await this.criarClienteAsaas(contribuinte);
        const newCustomerId = contribuinteAtualizado.asaasCustomerId;

        if (!newCustomerId) {
          throw new BadRequestException('Falha ao recriar cliente no Asaas.');
        }

        return this.criarAssinatura(newCustomerId, billingType, value, false);
      }
      throw new BadRequestException(
        `Erro ao criar assinatura: ${
          axios.isAxiosError(error)
            ? error.response?.data?.errors?.[0]?.description || error.message
            : error.message
        }`,
      );
    }
  }

  private async getPaymentLinks(subscriptionId: string) {
    if (this.isAssinaturaGratuita(subscriptionId)) {
      return {};
    }

    try {
      this.logger.log(
        `Buscando links de pagamento para a assinatura: ${subscriptionId}`,
      );
      const response = await axios.get(
        `${this.baseUrl}/subscriptions/${subscriptionId}/payments`,
        this.axiosHeaders,
      );
      const pagamento = response.data.data?.[0];
      return pagamento || {};
    } catch (error) {
      this.logger.error(`Erro ao buscar links de pagamento: ${error.message}`);
      return {};
    }
  }

  private async cancelPendingSubscriptions(
    contribuinteId: number,
    maxAgeHours: number = 24,
  ) {
    const cutoffDate = new Date(Date.now() - maxAgeHours * 60 * 60 * 1000);
    const pendentes = await this.prisma.assinatura.findMany({
      where: {
        contribuinteId,
        status: 'PENDING',
        updatedAt: { lt: cutoffDate },
      },
    });

    for (const assinatura of pendentes) {
      if (!this.isAssinaturaGratuita(assinatura.asaasId)) {
        try {
          await axios.delete(
            `${this.baseUrl}/subscriptions/${assinatura.asaasId}`,
            this.axiosHeaders,
          );
          this.logger.log(
            `Assinatura pendente ${assinatura.asaasId} cancelada por inatividade.`,
          );
        } catch (error) {
          this.logger.error(
            `Erro ao cancelar assinatura ${assinatura.asaasId}: ${error.message}`,
          );
        }
      }
      await this.prisma.assinatura.update({
        where: { id: assinatura.id },
        data: { status: 'INACTIVE' },
      });
    }
  }

  async create(dto: CreatePagamentoDto) {
    const contribuinte = await this.prisma.contribuinte.findUnique({
      where: { id: dto.contribuinteId },
      include: { Usuario: true },
    });

    if (!contribuinte) {
      throw new NotFoundException('Contribuinte não encontrado.');
    }

    const plano = await this.prisma.planos.findUnique({
      where: { id: dto.planoId },
    });

    if (!plano) {
      throw new NotFoundException('Plano não encontrado.');
    }

    // Verificar assinaturas pendentes
    const assinaturaPendente = await this.prisma.assinatura.findFirst({
      where: {
        contribuinteId: dto.contribuinteId,
        status: 'PENDING',
      },
    });

    if (assinaturaPendente) {
      // Cancelar assinatura pendente antiga automaticamente se for mais velha que 24 horas
      const cutoffDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
      if (assinaturaPendente.updatedAt < cutoffDate) {
        this.logger.log(
          `Assinatura pendente ${assinaturaPendente.asaasId} expirada. Cancelando...`,
        );
        if (!this.isAssinaturaGratuita(assinaturaPendente.asaasId)) {
          try {
            await axios.delete(
              `${this.baseUrl}/subscriptions/${assinaturaPendente.asaasId}`,
              this.axiosHeaders,
            );
          } catch (error) {
            this.logger.error(
              `Erro ao cancelar assinatura pendente ${assinaturaPendente.asaasId}: ${error.message}`,
            );
          }
        }
        await this.prisma.assinatura.update({
          where: { id: assinaturaPendente.id },
          data: { status: 'INACTIVE' },
        });
      } else {
        throw new BadRequestException(
          'Já existe uma assinatura pendente para este contribuinte. Cancele ou conclua o pagamento antes de iniciar um novo.',
        );
      }
    }

    // Cancelar assinaturas pendentes antigas (mais de 24 horas)
    await this.cancelPendingSubscriptions(dto.contribuinteId);

    if (plano.valor.equals(0)) {
      const asaasId = `GRATUITO-${dto.contribuinteId}-${Date.now()}`;
      this.logger.log(
        `Criando ou atualizando assinatura gratuita com asaasId: ${asaasId}`,
      );

      const assinaturaGratuita = await this.prisma.assinatura.upsert({
        where: { asaasId },
        create: {
          contribuinteId: dto.contribuinteId,
          valor: 0,
          ciclo: 'MONTHLY',
          billingType: 'GRATUITO',
          status: 'ACTIVE',
          descricao: plano.titulo,
          asaasId,
          nextDueDate: null,
          planoId: plano.id,
        },
        update: {
          status: 'ACTIVE',
          descricao: plano.titulo,
          planoId: plano.id,
          updatedAt: new Date(),
        },
      });

      await this.prisma.contribuinte.update({
        where: { id: dto.contribuinteId },
        data: { asaasCustomerId: asaasId },
      });

      this.logger.log(
        `Assinatura gratuita ${assinaturaGratuita.asaasId} criada ou atualizada com sucesso.`,
      );

      return {
        status: 'success',
        message: 'Plano gratuito ativado com sucesso.',
        subscriptionId: assinaturaGratuita.asaasId,
      };
    }

    const contribuinteAtualizado = await this.ensureClienteAsaas(
      contribuinte,
      true,
    );
    const customerId = contribuinteAtualizado.asaasCustomerId;

    if (!customerId || this.isAssinaturaGratuita(customerId)) {
      throw new BadRequestException(
        'Cliente inválido no Asaas para plano pago.',
      );
    }

    const assinatura = await this.criarAssinatura(
      customerId,
      dto.billingType,
      Number(plano.valor),
    );

    const pagamento = await this.getPaymentLinks(assinatura.id);
    const paymentLink =
      pagamento?.bankSlipUrl ||
      pagamento?.pixQrCode?.payload ||
      pagamento?.invoiceUrl ||
      null;

    const assinaturaExistente = await this.prisma.assinatura.findUnique({
      where: { asaasId: assinatura.id },
    });

    if (assinaturaExistente) {
      this.logger.warn(
        `Assinatura com asaasId ${assinatura.id} já existe. Atualizando...`,
      );
      await this.prisma.assinatura.update({
        where: { asaasId: assinatura.id },
        data: {
          contribuinteId: dto.contribuinteId,
          valor: Number(plano.valor),
          ciclo: 'MONTHLY',
          billingType: dto.billingType,
          status: 'PENDING',
          descricao: plano.titulo,
          nextDueDate: safeDate(assinatura.nextDueDate),
          planoId: plano.id,
          paymentLink,
          updatedAt: new Date(),
        },
      });
    } else {
      await this.prisma.assinatura.create({
        data: {
          asaasId: assinatura.id,
          contribuinteId: dto.contribuinteId,
          valor: Number(plano.valor),
          ciclo: 'MONTHLY',
          billingType: dto.billingType,
          status: 'PENDING',
          descricao: plano.titulo,
          nextDueDate: safeDate(assinatura.nextDueDate),
          planoId: plano.id,
          paymentLink,
        },
      });
    }

    return {
      status: 'pending',
      message: 'Pagamento pendente. Aguarde a confirmação.',
      subscriptionId: assinatura.id,
      paymentId: pagamento?.id,
      bankSlipUrl: pagamento?.bankSlipUrl,
      invoiceUrl: pagamento?.invoiceUrl,
      pixQrCode: pagamento?.pixQrCode?.payload,
      pixExpiration: pagamento?.pixQrCode?.expirationDate,
      creditCardStatus: pagamento?.creditCardStatus,
    };
  }

  async handleWebhook(body: AsaasWebhook, access_token: string) {
    const { event, subscription, payment } = body;

    if (access_token !== this.webhookToken) {
      throw new ForbiddenException('Token de autenticação inválido.');
    }

    const subscriptionId = subscription?.id || payment?.subscription;
    const customerId = subscription?.customer || payment?.customer;

    if (!subscriptionId || !customerId) {
      this.logger.warn(
        `Webhook recebido sem subscriptionId ou customerId: ${JSON.stringify(body)}`,
      );
      throw new BadRequestException(
        'Dados de assinatura ou cliente inválidos no webhook.',
      );
    }

    if (this.isAssinaturaGratuita(subscriptionId)) {
      this.logger.log(
        `Evento de webhook ignorado para assinatura gratuita: ${subscriptionId}`,
      );
      return { received: true };
    }

    const contribuinte = await this.prisma.contribuinte.findFirst({
      where: { asaasCustomerId: customerId },
    });

    if (!contribuinte) {
      this.logger.warn(
        `Contribuinte para customerId ${customerId} não encontrado. Tentando corrigir via CPF/CNPJ...`,
      );
      try {
        const response = await axios.get(
          `${this.baseUrl}/customers/${customerId}`,
          this.axiosHeaders,
        );
        const clienteData = response.data;
        const cpfCnpj = clienteData.cpfCnpj;

        if (!cpfCnpj) {
          this.logger.error(
            `CPF/CNPJ não encontrado para customerId ${customerId} no Asaas.`,
          );
          throw new NotFoundException(
            'CPF/CNPJ não encontrado no cliente Asaas.',
          );
        }

        const contribuinteAtualizado = await this.prisma.contribuinte.findFirst(
          {
            where: { cnpj_cpf: formartCpfCnpj(cpfCnpj) },
          },
        );

        if (!contribuinteAtualizado) {
          this.logger.error(
            `Contribuinte com CPF/CNPJ ${cpfCnpj} não encontrado no banco de dados.`,
          );
          throw new NotFoundException(
            'Contribuinte não encontrado no banco de dados.',
          );
        }

        await this.prisma.contribuinte.update({
          where: { id: contribuinteAtualizado.id },
          data: { asaasCustomerId: customerId },
        });
        this.logger.log(
          `Associação corrigida: contribuinte ${contribuinteAtualizado.id} agora associado ao customerId ${customerId}.`,
        );
      } catch (error) {
        this.logger.error(
          `Erro ao corrigir associação para customerId ${customerId}: ${error.message}`,
        );
        throw new BadRequestException(
          `Erro ao corrigir associação do cliente: ${error.message}`,
        );
      }
    }

    let subscriptionData: SubscriptionDto | undefined = subscription;
    if (!subscriptionData && payment?.subscription) {
      try {
        const response = await axios.get(
          `${this.baseUrl}/subscriptions/${payment.subscription}`,
          this.axiosHeaders,
        );
        subscriptionData = response.data;
        this.logger.log(
          `Detalhes da assinatura ${payment.subscription} buscados na API do Asaas.`,
        );
      } catch (error) {
        this.logger.error(
          `Erro ao buscar detalhes da assinatura no Asaas: ${error.message}`,
        );
        throw new BadRequestException(
          `Erro ao buscar detalhes da assinatura: ${error.message}`,
        );
      }
    }

    if (!subscriptionData) {
      this.logger.warn(
        `Não foi possível obter detalhes da assinatura ${subscriptionId}`,
      );
      throw new BadRequestException(
        'Não foi possível obter os detalhes da assinatura.',
      );
    }

    let paymentStatus = 'PENDING';
    if (payment?.id) {
      try {
        const paymentResponse = await axios.get(
          `${this.baseUrl}/payments/${payment.id}`,
          this.axiosHeaders,
        );
        paymentStatus = paymentResponse.data.status;
        this.logger.log(`Status do pagamento ${payment.id}: ${paymentStatus}`);
      } catch (error) {
        this.logger.warn(
          `Erro ao buscar status do pagamento ${payment.id}: ${error.message}`,
        );
      }
    }

    const mapStatusToPrisma = (asaasStatus: string): StatusAssinatura => {
      const statusMap: { [key: string]: StatusAssinatura } = {
        CONFIRMED: 'ACTIVE',
        PENDING: 'PENDING',
        OVERDUE: 'INACTIVE',
        DELETED: 'INACTIVE',
        REFUNDED: 'INACTIVE',
        INACTIVE: 'INACTIVE',
        ACTIVE: 'ACTIVE',
      };
      return statusMap[asaasStatus] || 'PENDING';
    };

    const upsertAssinatura = async (status: StatusAssinatura) => {
      const subscriptionValue = Number(
        (subscriptionData.value || 0).toFixed(2),
      );
      this.logger.log(`Valor da assinatura do webhook: ${subscriptionValue}`);

      const plano = await this.prisma.planos.findFirst({
        where: {
          valor: {
            gte: Number((subscriptionValue - 0.01).toFixed(2)),
            lte: Number((subscriptionValue + 0.01).toFixed(2)),
          },
        },
      });

      if (!plano) {
        this.logger.error(
          `Nenhum plano encontrado para o valor ${subscriptionValue} da assinatura ${subscriptionId}.`,
        );
        throw new BadRequestException(
          `Nenhum plano encontrado para o valor ${subscriptionValue}. Verifique os planos cadastrados.`,
        );
      }

      const assinaturaExistente = await this.prisma.assinatura.findUnique({
        where: { asaasId: subscriptionId },
      });

      if (!assinaturaExistente) {
        await this.prisma.assinatura.create({
          data: {
            asaasId: subscriptionId,
            contribuinteId: contribuinte?.id ?? 0,
            valor: subscriptionValue,
            ciclo: subscriptionData.cycle || 'MONTHLY',
            billingType: subscriptionData.billingType || 'UNDEFINED',
            status,
            descricao: subscriptionData.description || 'Assinatura padrão',
            nextDueDate: safeDate(subscriptionData.nextDueDate),
            planoId: plano.id,
          },
        });
        this.logger.log(
          `Assinatura ${subscriptionId} criada com status ${status}.`,
        );
      } else {
        await this.prisma.assinatura.update({
          where: { asaasId: subscriptionId },
          data: {
            valor: subscriptionValue,
            ciclo: subscriptionData.cycle || 'MONTHLY',
            billingType: subscriptionData.billingType || 'UNDEFINED',
            status,
            descricao: subscriptionData.description || 'Assinatura padrão',
            nextDueDate: safeDate(subscriptionData.nextDueDate),
            planoId: plano.id,
          },
        });
        this.logger.log(
          `Assinatura ${subscriptionId} atualizada para status ${status}.`,
        );
      }
    };

    switch (event) {
      case 'PAYMENT_CONFIRMED':
      case 'PAYMENT_RECEIVED':
        if (!payment?.id) {
          throw new BadRequestException(
            'Dados de pagamento inválidos no webhook.',
          );
        }
        await upsertAssinatura('ACTIVE');
        break;

      case 'PAYMENT_CREATED':
      case 'PAYMENT_AWAITING_RISK_ANALYSIS':
      case 'PAYMENT_AUTHORIZED':
        await upsertAssinatura(
          paymentStatus === 'CONFIRMED' ? 'ACTIVE' : 'PENDING',
        );
        break;

      case 'PAYMENT_OVERDUE':
      case 'PAYMENT_DELETED':
      case 'PAYMENT_REFUNDED':
      case 'PAYMENT_REFUND_IN_PROGRESS':
      case 'PAYMENT_REPROVED_BY_RISK_ANALYSIS':
      case 'PAYMENT_CREDIT_CARD_CAPTURE_REFUSED':
        await this.prisma.assinatura.updateMany({
          where: { asaasId: subscriptionId },
          data: { status: 'INACTIVE' },
        });
        this.logger.log(
          `Assinatura ${subscriptionId} marcada como INACTIVE devido a evento ${event}.`,
        );
        break;

      case 'SUBSCRIPTION_CREATED':
        await upsertAssinatura('PENDING');
        break;

      case 'SUBSCRIPTION_UPDATED': {
        this.logger.log(
          'UPDATE - Next due date:',
          subscriptionData.nextDueDate,
        );

        let effectiveStatus = subscriptionData.status || 'PENDING';
        const pagamentos = await this.getPaymentLinks(subscriptionId);
        if (pagamentos?.id) {
          try {
            const paymentResponse = await axios.get(
              `${this.baseUrl}/payments/${pagamentos.id}`,
              this.axiosHeaders,
            );
            const paymentStatus = paymentResponse.data.status;
            this.logger.log(
              `Status do pagamento ${pagamentos.id}: ${paymentStatus}`,
            );

            if (
              !PagamentoService.paymentSuccessStatuses.includes(
                paymentStatus,
              ) &&
              effectiveStatus === 'ACTIVE'
            ) {
              this.logger.warn(
                `Assinatura ${subscriptionId} marcada como ACTIVE no Asaas, mas pagamento ${pagamentos.id} está ${paymentStatus}. Ajustando para PENDING.`,
              );
              effectiveStatus = 'PENDING';
            }
          } catch (error) {
            this.logger.warn(
              `Erro ao verificar status do pagamento ${pagamentos.id}: ${error.message}`,
            );
          }
        }

        const paymentLink =
          pagamentos?.bankSlipUrl ||
          pagamentos?.pixQrCode?.payload ||
          pagamentos?.invoiceUrl ||
          null;

        await this.prisma.assinatura.updateMany({
          where: { asaasId: subscriptionId },
          data: {
            valor: Number(subscriptionData.value || 0),
            ciclo: subscriptionData.cycle || 'MONTHLY',
            billingType: subscriptionData.billingType || 'UNDEFINED',
            status: mapStatusToPrisma(effectiveStatus),
            descricao: subscriptionData.description || 'Assinatura padrão',
            nextDueDate: safeDate(subscriptionData.nextDueDate),
            paymentLink,
          },
        });
        this.logger.log(`Assinatura ${subscriptionId} atualizada.`);
        break;
      }

      case 'SUBSCRIPTION_INACTIVATED':
      case 'SUBSCRIPTION_DELETED':
        await this.prisma.assinatura.updateMany({
          where: { asaasId: subscriptionId },
          data: { status: 'INACTIVE' },
        });
        this.logger.log(`Assinatura ${subscriptionId} marcada como INACTIVE.`);
        break;

      case 'PAYMENT_UPDATED':
      case 'PAYMENT_CHECKOUT_VIEWED':
      case 'PAYMENT_BANK_SLIP_VIEWED':
      case 'PAYMENT_DUNNING_REQUESTED':
      case 'PAYMENT_DUNNING_RECEIVED':
      case 'PAYMENT_CHARGEBACK_REQUESTED':
      case 'PAYMENT_AWAITING_CHARGEBACK_REVERSAL':
      case 'PAYMENT_CHARGEBACK_DISPUTE':
      case 'PAYMENT_ANTICIPATED':
      case 'PAYMENT_REFUND_DENIED':
      case 'PAYMENT_PARTIALLY_REFUNDED':
      case 'PAYMENT_RECEIVED_IN_CASH_UNDONE':
      case 'PAYMENT_APPROVED_BY_RISK_ANALYSIS':
      case 'PAYMENT_RESTORED':
      case 'PAYMENT_SPLIT_DIVERGENCE_BLOCK':
      case 'PAYMENT_SPLIT_DIVERGENCE_BLOCK_FINISHED':
      case 'PAYMENT_SPLIT_CANCELLED':
        this.logger.log(
          `Evento ${event} recebido, mas não requer ação direta na assinatura.`,
        );
        break;

      case 'SUBSCRIPTION_SPLIT_DISABLED':
      case 'SUBSCRIPTION_SPLIT_DIVERGENCE_BLOCK':
      case 'SUBSCRIPTION_SPLIT_DIVERGENCE_BLOCK_FINISHED':
        this.logger.log(
          `Evento ${event} recebido, mas não requer ação direta.`,
        );
        break;

      default:
        this.logger.warn(`Evento ${event} não tratado.`);
    }

    return { received: true };
  }

  async getMySubscriptions(
    usuario: UsuarioWithContribuinte,
    query: GetMySubscriptionsQueryDto,
  ): Promise<PaginatedSubscriptionsResponse> {
    const {
      page,
      pageSize,
      search,
      dataInicio,
      dataFim,
      status,
      orderBy = 'createdAt',
      orderDirection = 'desc',
    } = query;

    const contribuinte = await this.prisma.contribuinte.findFirst({
      where: { Usuario: { id: usuario.id } },
      select: { id: true },
    });

    if (!contribuinte) {
      throw new NotFoundException('Contribuinte não encontrado.');
    }

    if (dataInicio && dataFim && new Date(dataInicio) > new Date(dataFim)) {
      throw new BadRequestException(
        'dataInicio não pode ser maior que dataFim',
      );
    }

    const skip = (page - 1) * pageSize;

    const where: Prisma.AssinaturaWhereInput = {
      contribuinteId: contribuinte.id,
    };

    if (search) {
      const trimmedSearch = search.trim();
      if (trimmedSearch) {
        // Filtrar os valores do enum StatusAssinatura que correspondem ao texto de busca
        const matchedStatuses = Object.values(StatusAssinatura).filter((s) =>
          s.toLowerCase().includes(trimmedSearch.toLowerCase()),
        );

        where.OR = [
          { descricao: { contains: trimmedSearch, mode: 'insensitive' } },
          { billingType: { contains: trimmedSearch, mode: 'insensitive' } },
          {
            plano: { titulo: { contains: trimmedSearch, mode: 'insensitive' } },
          },
          ...(matchedStatuses.length > 0
            ? [{ status: { in: matchedStatuses } }]
            : []),
        ];
      }
    }

    if (dataInicio || dataFim) {
      where.createdAt = {};
      if (dataInicio) {
        const startDate = new Date(dataInicio);
        startDate.setUTCHours(0, 0, 0, 0);
        where.createdAt.gte = startDate;
      }
      if (dataFim) {
        const endDate = new Date(dataFim);
        endDate.setUTCHours(23, 59, 59, 999);
        where.createdAt.lte = endDate;
      }
    }

    if (status) {
      where.status = status;
    }

    const total = await this.prisma.assinatura.count({ where });

    const assinaturas = await this.prisma.assinatura.findMany({
      where,
      include: { plano: true },
      skip,
      take: Number(pageSize),
      orderBy: { [orderBy]: orderDirection },
    });

    const totalPages = Math.ceil(total / pageSize);

    return {
      data: assinaturas.map((a) => ({
        asaasId: a.asaasId,
        valor: a.valor,
        ciclo: a.ciclo,
        billingType: a.billingType,
        status: a.status,
        descricao: a.descricao,
        nextDueDate: a.nextDueDate,
        paymentLink: a.paymentLink,
        createdAt: a.createdAt,
        updatedAt: a.updatedAt,
        plano: a.plano,
      })),
      total,
      totalPages,
      currentPage: page,
      pageSize,
    };
  }

  async getMySubscription(usuario: UsuarioWithContribuinte) {
    const contribuinte = await this.prisma.contribuinte.findFirst({
      where: { Usuario: { id: usuario.id } },
    });

    if (!contribuinte) {
      throw new NotFoundException('Contribuinte não encontrado.');
    }

    const assinatura = await this.prisma.assinatura.findFirst({
      where: { contribuinteId: contribuinte.id, status: 'ACTIVE' },
      include: { plano: true },
      orderBy: { createdAt: 'desc' },
    });

    if (assinatura && this.isAssinaturaGratuita(assinatura.asaasId)) {
      return {
        ...assinatura,
        status: 'ACTIVE',
      };
    }

    return assinatura || [];
  }

  async getSubscriptionStatus(asaasId: string) {
    const assinatura = await this.prisma.assinatura.findUnique({
      where: { asaasId },
    });

    if (!assinatura) {
      throw new NotFoundException('Assinatura não encontrada.');
    }

    return {
      status: this.isAssinaturaGratuita(asaasId) ? 'ACTIVE' : assinatura.status,
      paymentLink: assinatura.paymentLink,
      assinatura,
    };
  }

  async cancelSubscription(asaasId: string) {
    if (this.isAssinaturaGratuita(asaasId)) {
      this.logger.log(`Cancelando assinatura gratuita: ${asaasId}`);
      await this.prisma.assinatura.updateMany({
        where: { asaasId: String(asaasId) },
        data: { status: 'INACTIVE' },
      });

      return { message: 'Assinatura gratuita cancelada com sucesso.' };
    }

    try {
      await axios.delete(`${this.baseUrl}/subscriptions/${asaasId}`, {
        headers: { access_token: this.apiKey },
      });
    } catch (error) {
      this.logger.error(
        `Erro ao cancelar assinatura no Asaas: ${error.message}`,
      );
      throw new BadRequestException(
        `Erro ao cancelar assinatura no Asaas: ${
          axios.isAxiosError(error)
            ? error.response?.data?.errors?.[0]?.description || error.message
            : error.message
        }`,
      );
    }

    await this.prisma.assinatura.updateMany({
      where: { asaasId: String(asaasId) },
      data: { status: 'INACTIVE' },
    });

    return { message: 'Assinatura cancelada com sucesso.' };
  }

  async getMySubscriptionsHistory(usuario: UsuarioWithContribuinte) {
    const contribuinte = await this.prisma.contribuinte.findFirst({
      where: { Usuario: { id: usuario.id } },
    });

    if (!contribuinte?.asaasCustomerId) {
      throw new NotFoundException('Cliente Asaas não vinculado.');
    }

    if (this.isAssinaturaGratuita(contribuinte.asaasCustomerId)) {
      this.logger.log(
        `Histórico de assinaturas para ${contribuinte.id}: Assinatura gratuita, retornando vazio.`,
      );
      return {
        total: 0,
        pagamentos: [],
      };
    }

    const assinatura = await this.prisma.assinatura.findMany({
      where: { contribuinteId: contribuinte.id },
      orderBy: { createdAt: 'desc' },
    });

    const ultimaAssinatura = assinatura.find((a) => a.status === 'ACTIVE');

    if (ultimaAssinatura?.valor === 0) {
      return {
        total: 0,
        pagamentos: [],
      };
    }

    try {
      const { data } = await axios.get(
        `${this.baseUrl}/payments?customer=${contribuinte.asaasCustomerId}`,
        this.axiosHeaders,
      );

      if (ultimaAssinatura) {
        const payment = data.data.find(
          (p: AsaasPayment) => p.subscription === ultimaAssinatura.asaasId,
        );

        if (payment) {
          if (
            !PagamentoService.paymentSuccessStatuses.includes(payment.status) &&
            ultimaAssinatura.status === 'ACTIVE'
          ) {
            this.logger.warn(
              `Inconsistência detectada: Assinatura ${ultimaAssinatura.asaasId} está ACTIVE, mas pagamento ${payment.id} está ${payment.status}. Atualizando status para PENDING.`,
            );
            await this.prisma.assinatura.update({
              where: { id: ultimaAssinatura.id },
              data: { status: 'PENDING' },
            });
          }
        }
      }

      return {
        pago: data.data.some((p: AsaasPayment) =>
          PagamentoService.paymentSuccessStatuses.includes(p.status),
        ),
        total: data.count,
        pagamentos: data.data.map((p: AsaasPayment) => ({
          ...p,
          createdAt: new Date(p.createdAt),
          updatedAt: new Date(p.updatedAt),
        })),
      };
    } catch (error) {
      this.logger.error(
        `Erro ao buscar histórico de pagamentos: ${error.message}`,
      );
      throw new BadRequestException(
        `Erro ao buscar histórico de pagamentos: ${error.message}`,
      );
    }
  }

  async updateCreditCard(asaasId: string, dto: UpdateCartaoDto) {
    if (this.isAssinaturaGratuita(asaasId)) {
      throw new BadRequestException(
        'Não é possível atualizar cartão para uma assinatura gratuita.',
      );
    }

    try {
      await axios.post(
        `${this.baseUrl}/subscriptions/${asaasId}/updateCreditCardHolderInfo`,
        {
          creditCardToken: dto.creditCardToken,
        },
        this.axiosHeaders,
      );

      return { message: 'Cartão atualizado com sucesso, sem cobrança.' };
    } catch (error) {
      throw new BadRequestException(
        `Erro ao atualizar cartão: ${
          axios.isAxiosError(error)
            ? error.response?.data?.errors?.[0]?.description || error.message
            : error.message
        }`,
      );
    }
  }

  private async verifySubscription(asaasId: string) {
    if (this.isAssinaturaGratuita(asaasId)) {
      this.logger.log(
        `Verificação simulada para assinatura gratuita: ${asaasId}`,
      );
      return true;
    }

    try {
      await axios.get(
        `${this.baseUrl}/subscriptions/${asaasId}`,
        this.axiosHeaders,
      );
      return true;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        this.logger.warn(`Assinatura ${asaasId} não encontrada no Asaas.`);
        return false;
      }
      this.logger.error(
        `Erro ao verificar assinatura ${asaasId}: ${error.message}`,
      );
      throw new BadRequestException(
        `Erro ao verificar assinatura: ${error.message}`,
      );
    }
  }

  private async verifySubscriptionStatus(
    asaasId: string,
  ): Promise<string | null> {
    if (this.isAssinaturaGratuita(asaasId)) {
      this.logger.log(
        `Status simulado para assinatura gratuita ${asaasId}: ACTIVE`,
      );
      return 'ACTIVE';
    }

    try {
      const { data } = await axios.get(
        `${this.baseUrl}/subscriptions/${asaasId}`,
        this.axiosHeaders,
      );
      return data.status;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404)
        return null;
      throw new BadRequestException(
        `Erro ao verificar status da assinatura: ${error.message}`,
      );
    }
  }

  async updateSubscription(
    usuario: UsuarioWithContribuinte,
    dto: UpdateAssinaturaDto,
  ) {
    const contribuinte = await this.prisma.contribuinte.findFirst({
      where: { Usuario: { id: usuario.id } },
      include: {
        Assinatura: { orderBy: { createdAt: 'desc' }, take: 1 },
        Usuario: true,
      },
    });

    if (!contribuinte) {
      throw new NotFoundException('Contribuinte não encontrado');
    }

    // Cancelar assinaturas pendentes antigas
    await this.cancelPendingSubscriptions(contribuinte.id);

    const assinaturaAtual = contribuinte.Assinatura[0];
    const planoNovo = await this.prisma.planos.findUnique({
      where: { id: dto.planoId },
    });

    if (!planoNovo) {
      throw new NotFoundException('Plano não encontrado');
    }

    const isPlanoGratuito = planoNovo.valor.equals(0);

    if (
      assinaturaAtual &&
      this.isAssinaturaGratuita(assinaturaAtual.asaasId) &&
      isPlanoGratuito
    ) {
      if (assinaturaAtual.planoId === planoNovo.id) {
        throw new BadRequestException(
          'Você já está no plano gratuito selecionado.',
        );
      }

      const novaAssinaturaDB = await this.prisma.assinatura.update({
        where: { id: assinaturaAtual.id },
        data: {
          status: 'ACTIVE',
          descricao: planoNovo.titulo,
          planoId: planoNovo.id,
          updatedAt: new Date(),
        },
      });

      return {
        message: 'Assinatura gratuita atualizada',
        assinatura: novaAssinaturaDB,
      };
    }

    const contribuinteAtualizado = await this.ensureClienteAsaas(
      contribuinte,
      !isPlanoGratuito,
    );
    const customerId = contribuinteAtualizado.asaasCustomerId;

    if (!customerId) {
      throw new BadRequestException('Cliente não encontrado no Asaas.');
    }

    this.logger.log(
      `Usando customerId atualizado: ${customerId} para o contribuinte ${contribuinte.id}`,
    );

    if (
      !assinaturaAtual ||
      this.isAssinaturaGratuita(assinaturaAtual.asaasId)
    ) {
      if (!isPlanoGratuito) {
        if (assinaturaAtual) {
          await this.prisma.assinatura.update({
            where: { id: assinaturaAtual.id },
            data: { status: 'INACTIVE' },
          });
        }

        const novaAssinatura = await this.criarAssinatura(
          customerId,
          dto.billingType ?? 'PIX',
          Number(planoNovo.valor),
        );

        const pagamento = await this.getPaymentLinks(novaAssinatura.id);
        const paymentLink =
          pagamento?.bankSlipUrl ||
          pagamento?.pixQrCode?.payload ||
          pagamento?.invoiceUrl ||
          null;

        await this.prisma.assinatura.create({
          data: {
            asaasId: novaAssinatura.id,
            contribuinteId: contribuinte.id,
            valor: Number(planoNovo.valor),
            ciclo: 'MONTHLY',
            billingType: dto.billingType ?? 'PIX',
            status: 'PENDING',
            descricao: planoNovo.titulo,
            nextDueDate: safeDate(novaAssinatura.nextDueDate),
            planoId: planoNovo.id,
            paymentLink,
          },
        });

        return {
          status: 'pending',
          message: 'Pagamento pendente. Aguarde a confirmação.',
          subscriptionId: novaAssinatura.id,
          paymentId: pagamento?.id,
          bankSlipUrl: pagamento?.bankSlipUrl,
          invoiceUrl: pagamento?.invoiceUrl,
          pixQrCode: pagamento?.pixQrCode?.payload,
          pixExpiration: pagamento?.pixQrCode?.expirationDate,
          creditCardStatus: pagamento?.creditCardStatus,
        };
      } else {
        const novaAssinaturaDB = await this.prisma.assinatura.upsert({
          where: {
            asaasId:
              assinaturaAtual?.asaasId ||
              `GRATUITO-${contribuinte.id}-${Date.now()}`,
          },
          create: {
            contribuinteId: contribuinte.id,
            valor: 0,
            ciclo: 'MONTHLY',
            billingType: 'GRATUITO',
            status: 'ACTIVE',
            descricao: planoNovo.titulo,
            asaasId: `GRATUITO-${contribuinte.id}-${Date.now()}`,
            nextDueDate: null,
            planoId: planoNovo.id,
          },
          update: {
            status: 'ACTIVE',
            descricao: planoNovo.titulo,
            planoId: planoNovo.id,
            updatedAt: new Date(),
          },
        });

        await this.prisma.contribuinte.update({
          where: { id: contribuinte.id },
          data: { asaasCustomerId: novaAssinaturaDB.asaasId },
        });

        return {
          message: 'Assinatura gratuita mantida ou atualizada',
          assinatura: novaAssinaturaDB,
        };
      }
    }

    if (
      assinaturaAtual &&
      !this.isAssinaturaGratuita(assinaturaAtual.asaasId) &&
      !isPlanoGratuito
    ) {
      const subscriptionExists = await this.verifySubscription(
        assinaturaAtual.asaasId,
      );
      if (!subscriptionExists) {
        this.logger.warn(
          `Assinatura ${assinaturaAtual.asaasId} não existe mais. Criando nova assinatura...`,
        );
        await this.prisma.assinatura.update({
          where: { id: assinaturaAtual.id },
          data: { status: 'INACTIVE' },
        });

        const novaAssinatura = await this.criarAssinatura(
          customerId,
          dto.billingType ?? 'PIX',
          Number(planoNovo.valor),
        );

        const pagamento = await this.getPaymentLinks(novaAssinatura.id);
        const paymentLink =
          pagamento?.bankSlipUrl ||
          pagamento?.pixQrCode?.payload ||
          pagamento?.invoiceUrl ||
          null;

        await this.prisma.assinatura.create({
          data: {
            asaasId: novaAssinatura.id,
            contribuinteId: contribuinte.id,
            valor: Number(planoNovo.valor),
            ciclo: 'MONTHLY',
            billingType: dto.billingType ?? 'PIX',
            status: 'PENDING',
            descricao: planoNovo.titulo,
            nextDueDate: safeDate(novaAssinatura.nextDueDate),
            planoId: planoNovo.id,
            paymentLink,
          },
        });

        return {
          status: 'pending',
          message: 'Pagamento pendente. Aguarde a confirmação.',
          subscriptionId: novaAssinatura.id,
          paymentId: pagamento?.id,
          bankSlipUrl: pagamento?.bankSlipUrl,
          invoiceUrl: pagamento?.invoiceUrl,
          pixQrCode: pagamento?.pixQrCode?.payload,
          pixExpiration: pagamento?.pixQrCode?.expirationDate,
          creditCardStatus: pagamento?.creditCardStatus,
        };
      }

      const status = await this.verifySubscriptionStatus(
        assinaturaAtual.asaasId,
      );
      if (!status || !['ACTIVE', 'PENDING'].includes(status)) {
        this.logger.warn(
          `Assinatura ${assinaturaAtual.asaasId} com status inválido (${status}). Criando nova assinatura...`,
        );

        await this.prisma.assinatura.update({
          where: { id: assinaturaAtual.id },
          data: { status: 'INACTIVE' },
        });

        const novaAssinatura = await this.criarAssinatura(
          customerId,
          dto.billingType ?? 'PIX',
          Number(planoNovo.valor),
        );

        const pagamento = await this.getPaymentLinks(novaAssinatura.id);
        const paymentLink =
          pagamento?.bankSlipUrl ||
          pagamento?.pixQrCode?.payload ||
          pagamento?.invoiceUrl ||
          null;

        await this.prisma.assinatura.create({
          data: {
            asaasId: novaAssinatura.id,
            contribuinteId: contribuinte.id,
            valor: Number(planoNovo.valor),
            ciclo: 'MONTHLY',
            billingType: dto.billingType ?? 'PIX',
            status: 'PENDING',
            descricao: planoNovo.titulo,
            nextDueDate: safeDate(novaAssinatura.nextDueDate),
            planoId: planoNovo.id,
            paymentLink,
          },
        });

        return {
          status: 'pending',
          message: 'Pagamento pendente. Aguarde a confirmação.',
          subscriptionId: novaAssinatura.id,
          paymentId: pagamento?.id,
          bankSlipUrl: pagamento?.bankSlipUrl,
          invoiceUrl: pagamento?.invoiceUrl,
          pixQrCode: pagamento?.pixQrCode?.payload,
          pixExpiration: pagamento?.pixQrCode?.expirationDate,
          creditCardStatus: pagamento?.creditCardStatus,
        };
      }

      const { data } = await axios.put(
        `${this.baseUrl}/subscriptions/${assinaturaAtual.asaasId}`,
        {
          billingType: dto.billingType ?? assinaturaAtual.billingType,
          status: 'ACTIVE',
          cycle: 'MONTHLY',
          value: Number(planoNovo.valor),
          description: planoNovo.titulo,
          updatePendingPayments: true,
        },
        this.axiosHeaders,
      );

      const pagamento = await this.getPaymentLinks(assinaturaAtual.asaasId);
      const paymentLink =
        pagamento?.bankSlipUrl ||
        pagamento?.pixQrCode?.payload ||
        pagamento?.invoiceUrl ||
        null;

      const atualizada = await this.prisma.assinatura.update({
        where: { id: assinaturaAtual.id },
        data: {
          valor: Number(planoNovo.valor),
          descricao: data.description,
          planoId: planoNovo.id,
          billingType: dto.billingType ?? assinaturaAtual.billingType,
          nextDueDate: safeDate(data.nextDueDate) ?? null,
          paymentLink,
        },
      });

      return {
        message: 'Assinatura atualizada com sucesso',
        assinatura: atualizada,
      };
    }

    if (
      assinaturaAtual &&
      !this.isAssinaturaGratuita(assinaturaAtual.asaasId) &&
      isPlanoGratuito
    ) {
      await axios.delete(
        `${this.baseUrl}/subscriptions/${assinaturaAtual.asaasId}`,
        this.axiosHeaders,
      );

      await this.prisma.assinatura.update({
        where: { id: assinaturaAtual.id },
        data: { status: 'INACTIVE' },
      });

      const novaAssinaturaDB = await this.prisma.assinatura.create({
        data: {
          contribuinteId: contribuinte.id,
          valor: 0,
          ciclo: 'MONTHLY',
          billingType: 'GRATUITO',
          status: 'ACTIVE',
          descricao: planoNovo.titulo,
          asaasId: `GRATUITO-${contribuinte.id}-${Date.now()}`,
          nextDueDate: null,
          planoId: planoNovo.id,
        },
      });

      await this.prisma.contribuinte.update({
        where: { id: contribuinte.id },
        data: { asaasCustomerId: novaAssinaturaDB.asaasId },
      });

      return {
        message: 'Assinatura paga cancelada e gratuita ativada',
        assinatura: novaAssinaturaDB,
      };
    }
  }
}
