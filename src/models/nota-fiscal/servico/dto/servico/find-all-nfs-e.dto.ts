import { StatusNotaFiscal } from '@prisma/client';
import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';

export class FindAllNfseDto {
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
    { strict: false }, // Aceita YYYY-MM-DD sem exigir horário
    {
      message: 'O campo "dataInicio" deve ser uma data no formato YYYY-MM-DD.',
    },
  )
  dataInicio?: string;

  @IsOptional()
  @IsDateString(
    { strict: false }, // Aceita YYYY-MM-DD sem exigir horário
    { message: 'O campo "dataFim" deve ser uma data no formato YYYY-MM-DD.' },
  )
  dataFim?: string;

  @ValidateIf(
    (o) => o.situacao !== undefined && o.situacao !== null && o.situacao !== '',
  )
  @IsEnum(StatusNotaFiscal, {
    message:
      'O campo "situacao" deve seguir os seguintes valores ["EMITIDA", "CANCELADA", "DENEGADA"].',
  })
  @IsOptional()
  situacao?: StatusNotaFiscal;

  @IsOptional()
  @IsString()
  @IsIn(['dataEmissao', 'valorTotal', 'id'])
  orderBy?: string = 'dataEmissao';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  orderDirection?: 'asc' | 'desc' = 'desc';
}
