import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { CnpjModule } from './cnpj/cnpj.module';
import { EmailQueueModule } from './email-queue/email-queue.module';
import { ContribuinteModule } from './models/contribuinte/contribuinte.module';
import { MunicipioModule } from './models/municipio/municipio.module';
import { NotificacaoScheduler } from './models/nota-fiscal/schedulers/notificacao.scheduler';
import { NFSeModule } from './models/nota-fiscal/servico/nfse.module';
import { PagamentoModule } from './models/pagamento/pagamento.module';
import { PlanosModule } from './models/planos/planos.module';
import { TomadorModule } from './models/tomador/tomador.module';
import { UsuarioModule } from './models/usuario/usuario.module';
import { NotificacaoModule } from './notificacao/notificacao.module';
import { PrismaModule } from './prisma/prisma.module';
import { PrismaService } from './prisma/prisma.service';
import { RedisModule } from './redis/redis.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env`,
    }),
    ScheduleModule.forRoot(),
    AuthModule,
    PrismaModule,
    UsuarioModule,
    ContribuinteModule,
    TomadorModule,
    MunicipioModule,
    NFSeModule,
    EmailQueueModule,
    NotificacaoModule,
    RedisModule,
    PagamentoModule,
    PlanosModule,
    CnpjModule,
  ],
  controllers: [AppController],
  providers: [AppService, PrismaService, NotificacaoScheduler],
  exports: [],
})
export class AppModule {}
