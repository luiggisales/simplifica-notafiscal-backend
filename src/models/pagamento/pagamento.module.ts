import { forwardRef, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from 'src/auth/auth.module';
import { EmailQueueModule } from 'src/email-queue/email-queue.module';
import { NotificacaoModule } from 'src/notificacao/notificacao.module';
import { UsuarioModule } from '../usuario/usuario.module';
import { PagamentoController } from './pagamento.controller';
import { PagamentoService } from './pagamento.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    forwardRef(() => AuthModule),
    forwardRef(() => UsuarioModule),
    EmailQueueModule,
    NotificacaoModule,
  ],
  controllers: [PagamentoController],
  providers: [PagamentoService],
  exports: [PagamentoService],
})
export class PagamentoModule {}
