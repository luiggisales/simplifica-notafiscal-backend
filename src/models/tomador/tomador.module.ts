import { Module } from '@nestjs/common';
import { AuthModule } from 'src/auth/auth.module';
import { UsuarioModule } from '../usuario/usuario.module';
import { TomadorController } from './tomador.controller';
import { TomadorService } from './tomador.service';

@Module({
  imports: [AuthModule, UsuarioModule],
  controllers: [TomadorController],
  providers: [TomadorService],
  exports: [TomadorService],
})
export class TomadorModule {}
