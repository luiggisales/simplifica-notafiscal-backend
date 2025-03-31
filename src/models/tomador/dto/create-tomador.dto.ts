/* eslint-disable @typescript-eslint/no-unsafe-return */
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
  Matches,
  ValidateIf,
} from 'class-validator';

export class CreateTomadorDto {
  @IsString({ message: 'CPF/CNPJ deve ser uma string' })
  @Matches(/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$|^\d{3}\.\d{3}\.\d{3}-\d{2}$/, {
    message:
      'O CPF deve ter o formato 999.999.999-99 e o CNPJ deve ter o formato 99.999.999/9999-99',
  })
  cpfCnpj: string;

  @ValidateIf((o) => o.tipoPessoa === TipoPessoa.JURIDICA)
  @IsString({ message: 'Razão Social é obrigatória para pessoa jurídica' })
  @Length(1, 255, { message: 'Razão Social deve ter entre 1 e 255 caracteres' })
  razaoSocial?: string;

  @ValidateIf(
    (o) => o.tipoPessoa === TipoPessoa.FISICA && o.nome && o.nome.length > 0,
  )
  @IsString({ message: 'Nome é obrigatório para pessoa física' })
  @Length(1, 255, { message: 'Nome deve ter entre 1 e 255 caracteres' })
  nome?: string;

  @IsEnum(TipoPessoa, { message: 'Tipo de Pessoa deve ser FISICA ou JURIDICA' })
  tipoPessoa: TipoPessoa;

  @IsString({ message: 'Endereço é obrigatório' })
  @Length(1, 255, { message: 'Endereço deve ter entre 1 e 255 caracteres' })
  endereco: string;

  @IsString({ message: 'Número é obrigatório' })
  @Length(1, 20, { message: 'Número deve ter entre 1 e 20 caracteres' })
  numero: string;

  @IsString({ message: 'Bairro é obrigatório' })
  @Length(1, 100, { message: 'Bairro deve ter entre 1 e 100 caracteres' })
  bairro: string;

  @IsString({ message: 'Cidade é obrigatória' })
  @Length(1, 100, { message: 'Cidade deve ter entre 1 e 100 caracteres' })
  cidade: string;

  @IsString({ message: 'Estado é obrigatório' })
  estado: string;

  @IsString({ message: 'CEP é obrigatório' })
  @Matches(/^\d{5}-\d{3}$/, { message: 'CEP deve ter o formato 99999-999' })
  cep: string;

  @IsString({ message: 'Município é obrigatório' })
  @Length(1, 100, { message: 'Município deve ter entre 1 e 100 caracteres' })
  municipio: string;

  @IsNumber({}, { message: 'O código do município deve ser um número' })
  @IsPositive({ message: 'O código do município deve ser maior que zero' })
  codigo_municipio: number;

  @IsString({ message: 'UF é obrigatória' })
  @Length(2, 2, { message: 'UF deve ter exatamente 2 caracteres' })
  uf: string;

  @IsString({ message: 'Telefone é obrigatório' })
  @Matches(/^\+55 \d{2} \d{4,5}-\d{4}$/, {
    message:
      'Telefone deve ter o formato +55 99 9999-9999 ou +55 99 99999-9999',
  })
  telefone: string;

  @ValidateIf(
    (o) => o.tipoPessoa === TipoPessoa.FISICA && o.email && o.email.length > 0,
  )
  @IsEmail({}, { message: 'Email inválido' })
  @IsString({ message: 'Email é obrigatório para pessoa física' })
  @Length(1, 255, { message: 'Email deve ter entre 1 e 255 caracteres' })
  email?: string;

  @IsNumber({}, { message: 'O contribuinteId deve ser um número' })
  @IsOptional()
  @IsPositive({ message: 'O contribuinteId deve ser um valor positivo' })
  contribuinteId?: number;
}
