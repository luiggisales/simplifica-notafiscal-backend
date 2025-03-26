// src/modules/nota-fiscal/dto/servico/create-nfs-e.dto.ts
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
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

  @IsString({
    message: 'O campo "codigoTributacaoMunicipio" deve ser uma string.',
  })
  @IsOptional()
  codigoTributacaoMunicipio?: string;

  @IsString({ message: 'O campo "discriminacao" deve ser uma string.' })
  @IsOptional()
  discriminacao?: string;

  @IsNumber({}, { message: 'O campo "valorDeducoes" deve ser um número.' })
  @IsOptional()
  valorDeducoes?: number;
}

export class CreateNotaFiscalServicoDto {
  @IsString({ message: 'O campo "numero" deve ser uma string.' })
  @IsOptional()
  numero?: string;

  @IsString({ message: 'O campo "serie" deve ser uma string.' })
  @IsOptional()
  serie?: string;

  @IsString({ message: 'O campo "naturezaOperacao" deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo "naturezaOperacao" não pode estar vazio.' })
  naturezaOperacao: string;

  @IsString({ message: 'O campo "discriminacao" deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo "discriminacao" não pode estar vazio.' })
  discriminacao: string;

  @IsNumber({}, { message: 'O campo "contribuinteId" deve ser um número.' })
  @IsNotEmpty({ message: 'O campo "contribuinteId" não pode estar vazio.' })
  contribuinteId: number;

  @IsNumber({}, { message: 'O campo "tomadorId" deve ser um número.' })
  @IsNotEmpty({ message: 'O campo "tomadorId" não pode estar vazio.' })
  tomadorId: number; // Substituímos o tomador (TomadorDto) por apenas tomadorId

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
