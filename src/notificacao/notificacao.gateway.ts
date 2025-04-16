import { Logger } from '@nestjs/common';
import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*', // Ajuste conforme necessário para sua aplicação
  },
})
export class NotificacaoGateway {
  @WebSocketServer()
  server: Server;

  private logger: Logger = new Logger('NotificacaoGateway');

  private connectedUsers: Map<number, string> = new Map(); // Map de contribuinteId para socketId

  afterInit() {
    this.logger.log('WebSocket Gateway inicializado');
  }

  handleConnection(client: Socket) {
    const contribuinteId = client.handshake.query.contribuinteId as string;
    if (contribuinteId) {
      this.connectedUsers.set(Number(contribuinteId), client.id);
      this.logger.log(
        `Cliente conectado: ${client.id} (contribuinteId: ${contribuinteId})`,
      );
    }
  }

  handleDisconnect(client: Socket) {
    const contribuinteId = client.handshake.query.contribuinteId as string;
    if (contribuinteId) {
      this.connectedUsers.delete(Number(contribuinteId));
      this.logger.log(
        `Cliente desconectado: ${client.id} (contribuinteId: ${contribuinteId})`,
      );
    }
  }

  enviarNotificacao(
    contribuinteId: number,
    notificacao: { tipo: string; mensagem: string; dataNotificacao: string },
  ) {
    const socketId = this.connectedUsers.get(contribuinteId);
    if (socketId) {
      this.server.to(socketId).emit('notificacao', notificacao);
      this.logger.log(
        `Notificação enviada para contribuinteId ${contribuinteId}: ${notificacao.mensagem}`,
      );
    }
  }

  enviarNotificacaoParaTodos(notificacao: {
    tipo: string;
    mensagem: string;
    dataNotificacao: string;
  }) {
    // Envia para todos os clientes conectados
    this.server.emit('notificacao', notificacao);
    this.logger.log(
      `Notificação enviada para todos os contribuintes: ${notificacao.mensagem}`,
    );
  }
}
