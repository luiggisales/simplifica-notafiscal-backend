import { forwardRef, Module } from '@nestjs/common';
import { AuthModule } from 'src/auth/auth.module';
import { UsuarioModule } from 'src/models/usuario/usuario.module';
import { NotaFiscalUtilsService } from '../nota-fiscal.-utils.service';
import { NFSeController } from './nfse.contoller';
import { NFSeService } from './nfse.service';

@Module({
  imports: [forwardRef(() => AuthModule), forwardRef(() => UsuarioModule)],
  controllers: [NFSeController],
  providers: [NFSeService, NotaFiscalUtilsService],
  exports: [NFSeService, NotaFiscalUtilsService],
})
export class NFSeModule {}
