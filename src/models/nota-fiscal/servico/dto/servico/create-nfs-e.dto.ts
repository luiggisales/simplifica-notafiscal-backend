import { NaturezaOperacao } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export class ServicoDto {
  @IsString({ message: 'O campo "codigo" deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo "codigo" não pode estar vazio.' })
  codigo: string;

  @IsNumber({}, { message: 'O campo "valor" deve ser um número.' })
  @IsNotEmpty({ message: 'O campo "valor" não pode estar vazio.' })
  @IsPositive({ message: 'O campo "valor" deve ser maior que zero.' })
  valor: number;

  @IsString({ message: 'O campo "discriminacao" deve ser uma string.' })
  discriminacao: string;

  @IsNumber({}, { message: 'O campo "valorDeducoes" deve ser um número.' })
  valorDeducoes: number;

  @IsNumber({}, { message: 'O campo "aliquota" deve ser um número.' })
  @Min(0, { message: 'A alíquota deve ser maior ou igual a 0.' })
  @Max(5, { message: 'A alíquota não pode ser maior que 5%.' })
  @IsOptional()
  aliquota: number; // Novo campo pra alíquota
}

export class CreateNotaFiscalServicoDto {
  @IsString({ message: 'O campo "numero" deve ser uma string.' })
  @IsOptional()
  numero?: string;

  @IsString({ message: 'O campo "serie" deve ser uma string.' })
  @IsOptional()
  serie?: string;

  @IsString({ message: 'O campo "naturezaOperacao" deve ser uma string.' })
  @IsEnum(NaturezaOperacao, {
    message: 'O campo "naturezaOperacao" deve ser uma natureza de operação.',
  })
  @IsNotEmpty({ message: 'O campo "naturezaOperacao" não pode estar vazio.' })
  naturezaOperacao: NaturezaOperacao;

  @IsString({ message: 'O campo "discriminacao" deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo "discriminacao" não pode estar vazio.' })
  discriminacao: string;

  @IsNumber({}, { message: 'O campo "contribuinteId" deve ser um número.' })
  @IsNotEmpty({ message: 'O campo "contribuinteId" não pode estar vazio.' })
  contribuinteId: number;

  @IsNumber({}, { message: 'O campo "tomadorId" deve ser um número.' })
  @IsNotEmpty({ message: 'O campo "tomadorId" não pode estar vazio.' })
  tomadorId: number;

  @IsArray({ message: 'O campo "servicos" deve ser um array.' })
  @IsNotEmpty({ message: 'O campo "servicos" não pode estar vazio.' })
  @ValidateNested({ each: true })
  @Type(() => ServicoDto)
  servicos: ServicoDto[];

  @IsBoolean({ message: 'O campo "issRetido" deve ser um booleano.' })
  @IsOptional()
  issRetido?: boolean;

  @IsBoolean({ message: 'O campo "pisRetido" deve ser um booleano.' })
  @IsOptional()
  pisRetido?: boolean;

  @IsBoolean({ message: 'O campo "cofinsRetido" deve ser um booleano.' })
  @IsOptional()
  cofinsRetido?: boolean;

  @IsBoolean({ message: 'O campo "irRetido" deve ser um booleano.' })
  @IsOptional()
  irRetido?: boolean;

  @IsBoolean({ message: 'O campo "csllRetido" deve ser um booleano.' })
  @IsOptional()
  csllRetido?: boolean;

  @IsBoolean({ message: 'O campo "inssRetido" deve ser um booleano.' })
  @IsOptional()
  inssRetido?: boolean;
}
