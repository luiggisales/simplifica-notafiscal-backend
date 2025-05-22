import { StatusAssinatura } from '@prisma/client';
import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class GetMySubscriptionsQueryDto {
  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsNumber()
  page: number = 1;

  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsNumber()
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
  @IsEnum(StatusAssinatura)
  status?: StatusAssinatura;

  @IsOptional()
  @IsString()
  @IsIn(['createdAt', 'valor', 'status'])
  orderBy?: string = 'createdAt';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  orderDirection?: 'asc' | 'desc' = 'desc';
}
