import { TipoPessoa } from '@prisma/client';
import {
  IsEmail,
  IsEnum,
  IsOptional,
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
  cpf_cnpj: string;

  @ValidateIf((o) => o.tipo_pessoa === TipoPessoa.JURIDICA)
  @IsString({ message: 'Razão Social é obrigatória para pessoa jurídica' })
  @Length(1, 255, { message: 'Razão Social deve ter entre 1 e 255 caracteres' })
  razao_social?: string;

  @ValidateIf((o) => o.tipo_pessoa === TipoPessoa.FISICA)
  @IsString({ message: 'Nome é obrigatório para pessoa física' })
  @Length(1, 255, { message: 'Nome deve ter entre 1 e 255 caracteres' })
  nome?: string;

  @IsEnum(TipoPessoa, { message: 'Tipo de Pessoa deve ser FISICA ou JURIDICA' })
  tipo_pessoa: TipoPessoa;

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
  @Length(1, 100, { message: 'Estado deve ter entre 1 e 100 caracteres' })
  estado: string;

  @IsString({ message: 'CEP é obrigatório' })
  @Matches(/^\d{5}-\d{3}$/, { message: 'CEP deve ter o formato 99999-999' })
  cep: string;

  @ValidateIf((_, value) => value !== '')
  @IsString({ message: 'Código IBGE deve ser uma string' })
  @Length(7, 7, {
    message: 'Código IBGE deve ter exatamente 7 caracteres',
  })
  @IsOptional()
  codigoIbge?: string;

  @IsString({ message: 'UF é obrigatória' })
  @Length(2, 2, { message: 'UF deve ter exatamente 2 caracteres' })
  uf: string;

  @IsString({ message: 'Telefone é obrigatório' })
  @Matches(/^\+55 \d{2} \d{4,5}-\d{4}$/, {
    message:
      'Telefone deve ter o formato +55 99 9999-9999 ou +55 99 99999-9999',
  })
  telefone: string;

  @ValidateIf((o) => o.tipo_pessoa === TipoPessoa.FISICA && Boolean(o.email))
  @IsEmail({}, { message: 'Email inválido' })
  @IsString({ message: 'Email é obrigatório para pessoa física' })
  @Length(1, 255, { message: 'Email deve ter entre 1 e 255 caracteres' })
  email?: string;

  @IsOptional()
  contribuinteId?: number;
}
