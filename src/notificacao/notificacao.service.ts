import { Injectable } from '@nestjs/common';
import { TipoNotificacao } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificacaoGateway } from './notificacao.gateway';

@Injectable()
export class NotificacaoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificacaoGateway: NotificacaoGateway,
  ) {}

  async getAllContribuintes() {
    return this.prisma.contribuinte.findMany({
      select: { id: true },
    });
  }

  async criarNotificacao(
    contribuinteId: number,
    tipo: TipoNotificacao,
    mensagem: string,
  ) {
    // Verifica se o contribuinte existe
    const contribuinte = await this.prisma.contribuinte.findUnique({
      where: { id: contribuinteId },
    });

    if (!contribuinte) {
      throw new Error(`Contribuinte com ID ${contribuinteId} não encontrado`);
    }

    const notificacao = await this.prisma.notificacao.create({
      data: {
        contribuinteId,
        tipo,
        mensagem,
        dataNotificacao: new Date(),
      },
    });

    // Enviar notificação em tempo real
    this.notificacaoGateway.enviarNotificacao(contribuinteId, {
      tipo,
      mensagem,
      dataNotificacao: notificacao.dataNotificacao.toISOString(),
    });

    return notificacao;
  }

  async criarNotificacaoParaTodos(tipo: TipoNotificacao, mensagem: string) {
    // Busca todos os contribuintes
    const contribuintes = await this.getAllContribuintes();

    // Cria uma notificação para cada contribuinte
    const notificacoes = await Promise.all(
      contribuintes.map(async (contribuinte) => {
        return this.prisma.notificacao.create({
          data: {
            contribuinteId: contribuinte.id,
            tipo,
            mensagem,
            dataNotificacao: new Date(),
          },
        });
      }),
    );

    // Filtra notificações criadas com sucesso (remove nulls)
    const notificacoesCriadas = notificacoes.filter((n) => n !== null);

    // Envia notificação em tempo real para todos os contribuintes conectados
    this.notificacaoGateway.enviarNotificacaoParaTodos({
      tipo,
      mensagem,
      dataNotificacao: new Date().toISOString(),
    });

    return notificacoesCriadas;
  }

  async getNotificacoesContribuinte(contribuinteId: number) {
    return await this.prisma.notificacao.findMany({
      where: { contribuinteId },
      orderBy: { dataNotificacao: 'desc' },
    });
  }

  async marcarComoLida(notificacaoId: number) {
    return await this.prisma.notificacao.update({
      where: { id: notificacaoId },
      data: { lida: true },
    });
  }

  async marcarTodasComoLida(contribuinteId: number) {
    return this.prisma.notificacao.updateMany({
      where: {
        contribuinteId,
        lida: false,
      },
      data: { lida: true },
    });
  }

  async remove(id: number) {
    return this.prisma.notificacao.delete({
      where: {
        id,
      },
    });
  }
}
