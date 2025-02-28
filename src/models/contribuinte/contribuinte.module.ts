import { Module, forwardRef } from '@nestjs/common';
import { AuthModule } from 'src/auth/auth.module';
import { UsuarioModule } from '../usuario/usuario.module';
import { ContribuinteController } from './contribuinte.controller';
import { ContribuinteService } from './contribuinte.service';

@Module({
  imports: [forwardRef(() => AuthModule), forwardRef(() => UsuarioModule)],
  controllers: [ContribuinteController],
  providers: [ContribuinteService],
  exports: [ContribuinteService],
})
export class ContribuinteModule {}
