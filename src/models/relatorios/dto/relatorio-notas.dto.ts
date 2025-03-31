import { StatusNotaFiscal } from '@prisma/client';
import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
} from 'class-validator';

export class RelatorioNotasDto {
  @IsOptional()
  @Transform(({ value }) => Number(value))
  page: number = 1;

  @IsOptional()
  @Transform(({ value }) => Number(value))
  pageSize: number = 10;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsDateString(
    { strict: false },
    {
      message: 'O campo "dataInicio" deve ser uma data no formato YYYY-MM-DD.',
    },
  )
  dataInicio?: string;

  @IsOptional()
  @IsDateString(
    { strict: false },
    { message: 'O campo "dataFim" deve ser uma data no formato YYYY-MM-DD.' },
  )
  dataFim?: string;

  @IsOptional()
  @IsEnum(StatusNotaFiscal, {
    message:
      'O campo "situacao" deve ser um dos valores: EMITIDA, CANCELADA, DENEGADA.',
  })
  situacao?: StatusNotaFiscal;

  @IsOptional()
  @IsString()
  @IsIn(['dataEmissao', 'valorTotal', 'id'])
  orderBy?: 'dataEmissao' | 'valorTotal' | 'id' = 'dataEmissao';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  orderDirection?: 'asc' | 'desc' = 'desc';
}
