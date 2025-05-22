import { Module, forwardRef } from '@nestjs/common';
import { AuthModule } from 'src/auth/auth.module';
import { UploadModule } from 'src/upload/upload.module';
import { MunicipioModule } from '../municipio/municipio.module';
import { PagamentoModule } from '../pagamento/pagamento.module';
import { UsuarioModule } from '../usuario/usuario.module';
import { ContribuinteController } from './contribuinte.controller';
import { ContribuinteService } from './contribuinte.service';

@Module({
  imports: [
    forwardRef(() => AuthModule),
    forwardRef(() => UsuarioModule),
    MunicipioModule,
    UploadModule,
    PagamentoModule,
  ],
  controllers: [ContribuinteController],
  providers: [ContribuinteService],
  exports: [ContribuinteService],
})
export class ContribuinteModule {}
