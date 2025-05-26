import { TipoPessoa } from '@prisma/client'; // Importe o enum do Prisma
import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class GetMyTomadoresQueryDto {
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
  @IsString()
  cpf_cnpj?: string;

  @IsOptional()
  @IsString()
  razao_social?: string;

  @IsOptional()
  @IsString()
  nome?: string;

  @IsOptional()
  @IsEnum(TipoPessoa)
  @Transform(({ value }) => value.toUpperCase() as string)
  tipo_pessoa?: TipoPessoa;

  @IsOptional()
  @IsString()
  @IsIn(['id', 'cpf_cnpj', 'razao_social', 'nome', 'createdAt', 'updatedAt'])
  orderBy?: string = 'createdAt';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  orderDirection?: 'asc' | 'desc' = 'desc';
}
