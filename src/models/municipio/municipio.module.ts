import { Module } from '@nestjs/common';
import { AuthModule } from 'src/auth/auth.module';
import { PrismaService } from 'src/prisma/prisma.service';
import { UsuarioModule } from '../usuario/usuario.module';
import { MunicipioController } from './municipio.controller';
import { MunicipioService } from './municipio.service';

@Module({
  imports: [AuthModule, UsuarioModule],
  controllers: [MunicipioController],
  providers: [MunicipioService, PrismaService],
  exports: [MunicipioService],
})
export class MunicipioModule {}
