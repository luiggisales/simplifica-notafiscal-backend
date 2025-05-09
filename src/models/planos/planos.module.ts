import { forwardRef, Module } from '@nestjs/common';
import { AuthModule } from 'src/auth/auth.module';
import { EmailQueueModule } from 'src/email-queue/email-queue.module';
import { NotificacaoModule } from 'src/notificacao/notificacao.module';
import { UsuarioModule } from '../usuario/usuario.module';
import { PlanosController } from './planos.controller';
import { PlanosService } from './planos.service';

@Module({
  imports: [
    forwardRef(() => AuthModule),
    forwardRef(() => UsuarioModule),
    EmailQueueModule,
    NotificacaoModule,
  ],
  controllers: [PlanosController],
  providers: [PlanosService],
})
export class PlanosModule {}
