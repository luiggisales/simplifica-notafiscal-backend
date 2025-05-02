import { forwardRef, Module } from '@nestjs/common';
import { AuthModule } from 'src/auth/auth.module';
import { EmailQueueModule } from 'src/email-queue/email-queue.module';
import { UsuarioModule } from 'src/models/usuario/usuario.module';
import { NotificacaoModule } from 'src/notificacao/notificacao.module';
import { UploadModule } from 'src/upload/upload.module';
import { NotaFiscalUtilsService } from '../nota-fiscal-utils.service';
import { FaturamentoResetScheduler } from '../schedulers/faturamento-reset.scheduler';
import { NFSeController } from './nfse.contoller';
import { NFSeService } from './nfse.service';

@Module({
  imports: [
    forwardRef(() => AuthModule),
    forwardRef(() => UsuarioModule),
    EmailQueueModule,
    NotificacaoModule,
    UploadModule,
  ],
  controllers: [NFSeController],
  providers: [NFSeService, NotaFiscalUtilsService, FaturamentoResetScheduler],
  exports: [NFSeService, NotaFiscalUtilsService],
})
export class NFSeModule {}
