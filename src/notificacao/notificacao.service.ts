/* eslint-disable @typescript-eslint/no-unsafe-return */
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

  async criarNotificacao(
    contribuinteId: number,
    tipo: TipoNotificacao,
    mensagem: string,
  ) {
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

  async getNotificacoes(contribuinteId: number) {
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
}
