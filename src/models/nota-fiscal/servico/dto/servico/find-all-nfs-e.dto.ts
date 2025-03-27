import { StatusNotaFiscal } from '@prisma/client';
import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
} from 'class-validator';

export class FindAllNfseDto {
  @IsOptional({
    message: 'O campo "page" deve ser um número.',
  })
  @Transform(({ value }) => Number(value))
  page: number = 1;

  @IsOptional({
    message: 'O campo "pageSize" deve ser um número.',
  })
  @Transform(({ value }) => Number(value))
  pageSize: number = 10;

  @IsOptional({
    message: 'O campo "search" deve ser uma string.',
  })
  @IsString()
  search?: string;

  @IsOptional({
    message: 'O campo "dataInicio" deve ser uma string.',
  })
  @Transform(({ value }) => {
    if (typeof value !== 'string') return value as string;
    // Aceita formato DD/MM/YYYY e converte pra YYYY-MM-DD
    const [day, month, year] = value.split('/');
    if (day && month && year) {
      return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }
    return value;
  })
  @IsDateString(
    {},
    {
      message: 'O campo "dataInicio" deve ser uma data.',
    },
  )
  dataInicio?: string;

  @IsOptional({
    message: 'O campo "dataFim" deve ser uma string.',
  })
  @Transform(({ value }) => {
    if (typeof value !== 'string') return value as string;
    // Aceita formato DD/MM/YYYY e converte pra YYYY-MM-DD
    const [day, month, year] = value.split('/');
    if (day && month && year) {
      return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }
    return value;
  })
  @IsDateString(
    {},
    {
      message: 'O campo "dataFim" deve ser uma data.',
    },
  )
  dataFim?: string;

  @IsOptional({
    message: 'O campo "situacao" deve ser uma string.',
  })
  @IsEnum(StatusNotaFiscal)
  situacao?: StatusNotaFiscal;

  @IsOptional({
    message: 'O campo "orderBy" deve ser uma string.',
  })
  @IsString()
  @IsIn(['dataEmissao', 'valorTotal', 'id'])
  orderBy?: string = 'dataEmissao';

  @IsOptional({
    message: 'O campo "orderDirection" deve ser uma string.',
  })
  @IsString()
  orderDirection?: 'asc' | 'desc' = 'desc';
}
