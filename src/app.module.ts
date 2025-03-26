import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ContribuinteModule } from './models/contribuinte/contribuinte.module';
import { NotaFiscalModule } from './models/nota-fiscal/nota-fiscal.module';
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
    NotaFiscalModule,
    TomadorModule,
  ],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
