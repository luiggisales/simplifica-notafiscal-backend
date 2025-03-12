import { forwardRef, Module } from '@nestjs/common';
import { AuthModule } from 'src/auth/auth.module';
import { UsuarioModule } from '../usuario/usuario.module';
import { NotaFiscalController } from './nota-fiscal.controller';
import { NotaFiscalService } from './nota-fiscal.service';
import { NFSeService } from './servico/nfs-s.service';

@Module({
  imports: [forwardRef(() => AuthModule), forwardRef(() => UsuarioModule)],
  controllers: [NotaFiscalController],
  providers: [NotaFiscalService, NFSeService],
  exports: [NotaFiscalService, NFSeService],
})
export class NotaFiscalModule {}
