import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { EmailQueueModule } from './email-queue/email-queue.module';
import { ContribuinteModule } from './models/contribuinte/contribuinte.module';
import { MunicipioModule } from './models/municipio/municipio.module';
import { NFSeModule } from './models/nota-fiscal/servico/nfse.module';
import { TomadorModule } from './models/tomador/tomador.module';
import { UsuarioModule } from './models/usuario/usuario.module';
import { PrismaModule } from './prisma/prisma.module';
import { PrismaService } from './prisma/prisma.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ScheduleModule.forRoot(),

    // Models
    AuthModule,
    PrismaModule,
    UsuarioModule,
    ContribuinteModule,
    TomadorModule,
    MunicipioModule,
    NFSeModule,

    // Queues
    EmailQueueModule,
  ],
  controllers: [AppController],
  providers: [AppService, PrismaService],
  exports: [],
})
export class AppModule {}
