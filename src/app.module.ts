import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ContribuinteModule } from './models/contribuinte/contribuinte.module';
import { NFSeModule } from './models/nota-fiscal/servico/nfse.module';
import { RelatoriosModule } from './models/relatorios/relatorios.module';
import { TomadorModule } from './models/tomador/tomador.module';
import { UsuarioModule } from './models/usuario/usuario.module';
import { PrismaModule } from './prisma/prisma.module';
import { PrismaService } from './prisma/prisma.service';

@Module({
  imports: [
    AuthModule,
    PrismaModule,
    UsuarioModule,
    ContribuinteModule,
    TomadorModule,
    NFSeModule,
    RelatoriosModule,
  ],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
