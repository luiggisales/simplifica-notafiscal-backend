/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-enum-comparison */
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { PrismaService } from 'src/prisma/prisma.service';
import { ContribuinteWithUsuario } from 'src/types/contribuinte-with-usuario';
import { UsuarioWithContribuinte } from 'src/types/usuario-with-contribuinte';
import { AsaasWebhook } from './dto/asaas-webhook.dto';
import { CreatePagamentoDto } from './dto/create-pagamento.dto';
import { UpdateCartaoDto } from './dto/update-cartao.dto';

@Injectable()
export class PagamentoService {
  private readonly baseUrl: string;
  private readonly webhookToken: string;
  private readonly apiKey: string;
  private readonly mensalidade: number;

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

  private async criarClienteAsaas(
    contribuinte: ContribuinteWithUsuario,
  ): Promise<string> {
    try {
      const { data } = await axios.post(
        `${this.baseUrl}/customers`,
        {
          name: contribuinte.nome,
          email: contribuinte.Usuario?.email,
          cpfCnpj: contribuinte.cnpj_cpf,
        },
        this.axiosHeaders,
      );

      await this.prisma.contribuinte.update({
        where: { id: contribuinte.id },
        data: { asaasCustomerId: data.id },
      });

      return data.id;
    } catch (error) {
      throw new BadRequestException(
        `Erro ao criar cliente no Asaas: ${
          error.response?.data?.errors?.[0]?.description || error.message
        }`,
      );
    }
  }

  private async criarAssinatura(
    customerId: string,
    billingType: string,
    value: number,
  ) {
    try {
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

      return data;
    } catch (error) {
      throw new BadRequestException(
        `Erro ao criar assinatura: ${
          error.response?.data?.errors?.[0]?.description || error.message
        }`,
      );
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

    const assinaturaAtiva = await this.prisma.assinatura.findFirst({
      where: {
        contribuinteId: dto.contribuinteId,
        status: { notIn: ['INACTIVE', 'CANCELED'] },
      },
    });

    if (assinaturaAtiva) {
      throw new BadRequestException(
        'Já existe uma assinatura ativa para este contribuinte.',
      );
    }

    // 🔁 Lógica diferenciada para planos gratuitos
    if (plano.valor.equals(0)) {
      const assinaturaGratuita = await this.prisma.assinatura.create({
        data: {
          contribuinteId: dto.contribuinteId,
          valor: 0,
          ciclo: 'MONTHLY',
          billingType: 'GRATUITO',
          status: 'ACTIVE',
          descricao: plano.titulo,
          asaasId: `GRATUITO-${dto.contribuinteId}`,
          nextDueDate: null,
          planoId: plano.id,
        },
      });

      return {
        status: 'success',
        message: 'Plano gratuito ativado com sucesso.',
        subscriptionId: assinaturaGratuita.asaasId,
      };
    }

    // 🧾 Para planos pagos, segue com fluxo normal
    const customerId =
      contribuinte.asaasCustomerId ||
      (await this.criarClienteAsaas(contribuinte));

    const assinatura = await this.criarAssinatura(
      customerId,
      dto.billingType,
      Number(plano.valor),
    );

    await this.prisma.assinatura.create({
      data: {
        asaasId: assinatura.id,
        contribuinteId: dto.contribuinteId,
        valor: Number(plano.valor),
        ciclo: 'MONTHLY',
        billingType: dto.billingType,
        status: assinatura.status,
        descricao: assinatura.description,
        nextDueDate: assinatura.nextDueDate
          ? new Date(assinatura.nextDueDate)
          : null,
        planoId: plano.id,
      },
    });

    try {
      const { data } = await axios.get(
        `${this.baseUrl}/subscriptions/${assinatura.id}/payments`,
        this.axiosHeaders,
      );

      const pagamento = data.data?.[0];

      return {
        status: 'success',
        subscriptionId: assinatura.id,
        paymentId: pagamento?.id,
        bankSlipUrl: pagamento?.bankSlipUrl,
        invoiceUrl: pagamento?.invoiceUrl,
        pixQrCode: pagamento?.pixQrCode?.payload,
        pixExpiration: pagamento?.pixQrCode?.expirationDate,
      };
    } catch (error) {
      throw new BadRequestException(
        `Assinatura criada, mas erro ao obter link de pagamento: ${error.message}`,
      );
    }
  }

  async handleWebhook(body: AsaasWebhook, access_token: string) {
    const { event, subscription } = body;

    if (access_token !== this.webhookToken) {
      throw new ForbiddenException('Token de autenticação inválido.');
    }

    if (!subscription?.id || !subscription.customer) {
      throw new BadRequestException(
        'Dados de assinatura inválidos no webhook.',
      );
    }

    const contribuinte = await this.prisma.contribuinte.findFirst({
      where: { asaasCustomerId: subscription.customer },
    });

    if (!contribuinte) {
      throw new NotFoundException('Contribuinte não encontrado.');
    }

    const assinaturaData = {
      valor: subscription.value,
      ciclo: subscription.cycle,
      billingType: subscription.billingType,
      status: subscription.status,
      descricao: subscription.description,
      nextDueDate: subscription.nextDueDate
        ? new Date(subscription.nextDueDate)
        : null,
    };

    switch (event) {
      case 'SUBSCRIPTION_CREATED': {
        // Verifica se já existe uma assinatura com esse asaasId
        const assinaturaExistente = await this.prisma.assinatura.findFirst({
          where: { asaasId: subscription.id },
          select: { planoId: true },
        });

        await this.prisma.assinatura.upsert({
          where: { asaasId: subscription.id },
          create: {
            ...assinaturaData,
            asaasId: subscription.id,
            contribuinteId: contribuinte.id,
            planoId: assinaturaExistente?.planoId || 0,
          },
          update: assinaturaData,
        });
        break;
      }

      case 'SUBSCRIPTION_UPDATED':
        await this.prisma.assinatura.updateMany({
          where: { asaasId: subscription.id },
          data: assinaturaData,
        });
        break;

      case 'SUBSCRIPTION_INACTIVATED':
      case 'SUBSCRIPTION_DELETED':
        await this.prisma.assinatura.updateMany({
          where: { asaasId: subscription.id },
          data: { status: 'INACTIVE' },
        });
        break;

      default:
        console.warn(`Evento ${event} não tratado.`);
    }

    return { received: true };
  }

  async getMySubscriptions(usuario: UsuarioWithContribuinte) {
    const contribuinte = await this.prisma.contribuinte.findFirst({
      where: { Usuario: { id: usuario.id } },
    });

    if (!contribuinte) {
      throw new NotFoundException('Contribuinte não encontrado.');
    }

    const assinaturas = await this.prisma.assinatura.findMany({
      where: { contribuinteId: contribuinte.id },
      orderBy: { createdAt: 'desc' },
    });

    return {
      total: assinaturas.length,
      assinaturas: assinaturas.map((a) => ({
        asaasId: a.asaasId,
        valor: a.valor,
        ciclo: a.ciclo,
        billingType: a.billingType,
        status: a.status,
        descricao: a.descricao,
        nextDueDate: a.nextDueDate,
        createdAt: a.createdAt,
        updatedAt: a.updatedAt,
      })),
    };
  }

  async cancelSubscription(asaasId: number) {
    await axios.delete(`${this.baseUrl}/subscriptions/${asaasId}`, {
      headers: { access_token: this.apiKey },
    });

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

    // Se a assinatura for gratuita não realizar requisição para o asaas
    const assinatura = await this.prisma.assinatura.findFirst({
      where: { contribuinteId: contribuinte.id },
      select: { valor: true },
    });

    if (assinatura?.valor === 0) {
      return {
        total: 0,
        pagamentos: [],
      };
    }

    const { data } = await axios.get(
      `${this.baseUrl}/payments?customer=${contribuinte.asaasCustomerId}`,
      this.axiosHeaders,
    );

    return {
      total: data.count,
      pagamentos: data.data.map((p: any) => ({
        ...p,
        createdAt: new Date(p.createdAt),
        updatedAt: new Date(p.updatedAt),
      })),
    };
  }

  async updateCreditCard(asaasId: string, dto: UpdateCartaoDto) {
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
          error.response?.data?.errors?.[0]?.description || error.message
        }`,
      );
    }
  }
}
