import { PartialType } from '@nestjs/mapped-types';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { CreateContribuinteDto } from './create-contribuinte.dto';

export class UpdateContribuinteDto extends PartialType(CreateContribuinteDto) {}

export class UpdatePerfilDto {
  @IsString({ message: 'O nome deve ser uma string.' })
  @IsNotEmpty({ message: 'O nome é obrigatório.' })
  nome: string;

  @IsOptional()
  @IsString()
  razao_social?: string;

  @IsOptional()
  @IsString()
  logradouro?: string;

  @IsOptional()
  @IsString()
  numero_casa?: string;

  @IsOptional()
  @IsString()
  complemento?: string;

  @IsOptional()
  @IsString()
  bairro?: string;

  @IsOptional()
  @IsString()
  cep?: string;

  @IsOptional()
  @IsString()
  uf?: string;

  @IsOptional()
  @IsString()
  telefone_comercial?: string;

  @IsOptional()
  @IsString()
  telefone_celular?: string;

  @IsOptional()
  @IsString()
  inscricao_municipal?: string;

  @IsOptional()
  @IsString()
  cnae?: string;

  @IsOptional()
  cnaesSecundarios?: { codigo: string; descricao: string }[];
}
