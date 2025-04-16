import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { UsuarioModule } from '../models/usuario/usuario.module';
import { NotificacaoController } from './notificacao.controller';
import { NotificacaoGateway } from './notificacao.gateway';
import { NotificacaoService } from './notificacao.service';

@Module({
  imports: [AuthModule, UsuarioModule],
  providers: [NotificacaoGateway, NotificacaoService],
  controllers: [NotificacaoController],
  exports: [NotificacaoService],
})
export class NotificacaoModule {}
