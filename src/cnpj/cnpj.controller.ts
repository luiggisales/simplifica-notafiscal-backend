import { Controller, Get, Query } from '@nestjs/common';
import { IsPublic } from 'src/auth/decorators/is-public.decorator';
import { CnpjService } from './cnpj.service';
import { CnpjQueryDto } from './dto/cnpj.dto';

@Controller('cnpj')
export class CnpjController {
  constructor(private readonly cnpjService: CnpjService) {}

  @Get()
  @IsPublic()
  async findByCnpj(@Query() query: CnpjQueryDto) {
    const { cnpj } = query;
    return this.cnpjService.findByCnpj(cnpj);
  }
}
