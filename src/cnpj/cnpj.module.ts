import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CnpjController } from './cnpj.controller';
import { CnpjService } from './cnpj.service';

@Module({
  imports: [ConfigModule.forRoot()],
  controllers: [CnpjController],
  providers: [CnpjService],
  exports: [CnpjService],
})
export class CnpjModule {}
