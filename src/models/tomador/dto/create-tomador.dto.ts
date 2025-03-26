// src/modules/tomador/dto/create-tomador.dto.ts
import { TipoPessoa } from '@prisma/client';
import {
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Length,
  Validate,
} from 'class-validator';
import { IsValidCpfCnpj } from 'src/validators/is-valid-cpf-cnpj';

export class CreateTomadorDto {
  @Validate(IsValidCpfCnpj, { message: 'CPF ou CNPJ inválido' })
  @IsString({ message: 'CPF/CNPJ deve ser uma string' })
  cpfCnpj: string;

  @IsString({ message: 'Razão Social é obrigatória' })
  @Length(1, 255, { message: 'Razão Social deve ter entre 1 e 255 caracteres' })
  razaoSocial: string;

  @IsString({ message: 'Nome é obrigatório' })
  @Length(1, 255, { message: 'Nome deve ter entre 1 e 255 caracteres' })
  nome: string;

  @IsEnum(TipoPessoa, { message: 'Tipo de Pessoa deve ser FISICA ou JURIDICA' })
  @IsOptional()
  tipoPessoa?: TipoPessoa;

  @IsString()
  @IsOptional()
  @Length(0, 255, { message: 'Endereço deve ter no máximo 255 caracteres' })
  endereco?: string;

  @IsString()
  @IsOptional()
  @Length(0, 20, { message: 'Número deve ter no máximo 20 caracteres' })
  numero?: string;

  @IsString()
  @IsOptional()
  @Length(0, 100, { message: 'Bairro deve ter no máximo 100 caracteres' })
  bairro?: string;

  @IsString()
  @IsOptional()
  @Length(0, 100, { message: 'Cidade deve ter no máximo 100 caracteres' })
  cidade?: string;

  @IsString()
  @IsOptional()
  @Length(0, 2, { message: 'Estado deve ter no máximo 2 caracteres' })
  estado?: string;

  @IsString()
  @IsOptional()
  @Length(0, 9, { message: 'CEP deve ter no máximo 9 caracteres' })
  cep?: string;

  @IsString()
  @IsOptional()
  @Length(0, 100, { message: 'Município deve ter no máximo 100 caracteres' })
  municipio?: string;

  @IsNumber({}, { message: 'O código do município deve ser um número.' })
  @IsOptional()
  @IsPositive({ message: 'O código do município deve ser maior que zero.' })
  codigo_municipio?: number;

  @IsString()
  @IsOptional()
  @Length(0, 2, { message: 'UF deve ter no máximo 2 caracteres' })
  uf?: string;

  @IsString()
  @IsOptional()
  @Length(0, 20, { message: 'Telefone deve ter no máximo 20 caracteres' })
  telefone?: string;

  @IsEmail({}, { message: 'Email inválido' })
  @IsOptional()
  @Length(0, 255, { message: 'Email deve ter no máximo 255 caracteres' })
  email?: string;

  @IsNumber({}, { message: 'O contribuinteId deve ser um número' })
  @IsOptional()
  @IsPositive({ message: 'O contribuinteId deve ser um valor positivo' })
  contribuinteId?: number;
}
