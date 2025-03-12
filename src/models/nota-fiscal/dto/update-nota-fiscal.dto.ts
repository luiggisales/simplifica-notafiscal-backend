import { PartialType } from '@nestjs/mapped-types';
import {
  CreateNotaFiscalCompraDto,
  CreateNotaFiscalProdutoDto,
} from './create-nota-fiscal.dto';
import { CreateNotaFiscalServicoDto } from './servico/create-nfs-e.dto';

export class UpdateNotaFiscalServicoDto extends PartialType(
  CreateNotaFiscalServicoDto,
) {}

export class UpdateNotaFiscalCompraDto extends PartialType(
  CreateNotaFiscalCompraDto,
) {}

export class UpdateNotaFiscalProdutoDto extends PartialType(
  CreateNotaFiscalProdutoDto,
) {}
