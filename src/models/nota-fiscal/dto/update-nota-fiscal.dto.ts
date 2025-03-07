import { PartialType } from '@nestjs/mapped-types';
import {
  CreateNotaFiscalCompraDto,
  CreateNotaFiscalProdutoDto,
  CreateNotaFiscalServicoDto,
} from './create-nota-fiscal.dto';

export class UpdateNotaFiscalServicoDto extends PartialType(
  CreateNotaFiscalServicoDto,
) {}

export class UpdateNotaFiscalCompraDto extends PartialType(
  CreateNotaFiscalCompraDto,
) {}

export class UpdateNotaFiscalProdutoDto extends PartialType(
  CreateNotaFiscalProdutoDto,
) {}
