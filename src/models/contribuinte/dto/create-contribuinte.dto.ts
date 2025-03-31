/* eslint-disable @typescript-eslint/no-unsafe-return */
import { StatusContribuinte } from '@prisma/client';
import {
  ArrayNotEmpty,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsPhoneNumber,
  IsPositive,
  IsString,
  Matches,
  ValidateIf,
} from 'class-validator';

export enum TipoRecolhimento {
  EMPRESA = 'EMPRESA',
  AUTÔNOMO = 'AUTÔNOMO',
  SOCIEDADES_DE_PROFISSIONAIS = 'SOCIEDADES_DE_PROFISSIONAIS',
}

export enum RegimeTributario {
  SIMPLES_NACIONAL = 'SIMPLES_NACIONAL',
  LUCRO_PRESUMIDO = 'LUCRO_PRESUMIDO',
  LUCRO_REAL = 'LUCRO_REAL',
  MEI = 'MEI',
  REGIME_DE_TRIBUTACAO_DO_SIMPLES_NACIONAL_PARA_MEI = 'REGIME_DE_TRIBUTACAO_DO_SIMPLES_NACIONAL_PARA_MEI',
}

export class CreateContribuinteDto {
  @IsString({ message: 'O nome deve ser uma string.' })
  @IsNotEmpty({ message: 'O nome é obrigatório.' })
  nome: string;

  @IsString({ message: 'A razão social deve ser uma string.' })
  @IsNotEmpty({ message: 'A razão social é obrigatória.' })
  razao_social: string;

  @IsString({ message: 'O CNPJ ou CPF deve ser uma string.' })
  @IsNotEmpty({ message: 'O CNPJ ou CPF é obrigatório.' })
  @Matches(/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$|^\d{3}\.\d{3}\.\d{3}-\d{2}$/, {
    message:
      'O CNPJ ou CPF está no formato inválido. Use xx.xxx.xxx/xxxx-xx para CNPJ ou xxx.xxx.xxx-xx para CPF.',
  })
  cnpj_cpf: string;

  @IsString({ message: 'O logradouro deve ser uma string.' })
  @IsOptional()
  logradouro?: string;

  @IsString({ message: 'O número da casa deve ser uma string.' })
  @IsOptional()
  numero_casa?: string;

  @IsString({ message: 'O complemento deve ser uma string.' })
  @IsOptional()
  complemento?: string;

  @IsString({ message: 'O bairro deve ser uma string.' })
  @IsOptional()
  bairro?: string;

  @IsNumber({}, { message: 'O código do município deve ser um número.' })
  @IsOptional()
  @IsPositive({ message: 'O código do município deve ser maior que zero.' })
  codigo_municipio?: number;

  @IsString({ message: 'O CEP deve ser uma string.' })
  @IsOptional()
  cep?: string;

  @ValidateIf((o) => o.telefone_celular && o.telefone_celular !== '')
  @IsPhoneNumber('BR', {
    message:
      'O telefone comercial deve ser um número válido de telefone no Brasil.',
  })
  @IsOptional()
  telefone_comercial?: string;

  @ValidateIf((o) => o.telefone_celular && o.telefone_celular !== '')
  @IsPhoneNumber('BR', {
    message:
      'O telefone celular deve ser um número válido de telefone no Brasil.',
  })
  telefone_celular?: string;

  @IsString({ message: 'A UF deve ser uma string.' })
  @IsOptional()
  uf?: string;

  @IsString({ message: 'O município deve ser uma string.' })
  @IsOptional()
  municipio?: string;

  @IsString({ message: 'A inscrição municipal deve ser uma string.' })
  @IsOptional()
  inscricao_municipal?: string;

  @IsString({ message: 'O PIS/PASEP/NIT deve ser uma string.' })
  @IsOptional()
  pis_pasep_nit?: string;

  @IsNumberString({}, { message: 'O faturamento deve ser um número válido.' })
  @IsOptional()
  faturamento?: string;

  @IsEnum(TipoRecolhimento, {
    message:
      'O tipo de recolhimento deve ser um dos seguintes: EMPRESA, AUTÔNOMO, SOCIEDADES_DE_PROFISSIONAIS.',
  })
  @IsOptional()
  tipo_recolhimento?: TipoRecolhimento;

  @IsEnum(RegimeTributario, {
    message:
      'O regime tributário deve ser um dos seguintes: SIMPLES_NACIONAL, LUCRO_PRESUMIDO, LUCRO_REAL, MEI, REGIME_DE_TRIBUTACAO_DO_SIMPLES_NACIONAL_PARA_MEI.',
  })
  @IsOptional()
  regime_tributario?: RegimeTributario;

  @IsString({ message: 'O CNAE deve ser uma string.' })
  @IsOptional()
  cnae?: string;

  @IsArray({ message: 'Os CNAEs Secundários devem ser uma lista de objetos.' })
  @IsOptional()
  @ArrayNotEmpty({
    message: 'A lista de CNAEs Secundários não pode estar vazia.',
  })
  cnaesSecundarios?: { codigo: string; descricao: string }[];

  @IsEnum(StatusContribuinte, {
    message: 'O status deve ser um dos seguintes: ATIVO, INATIVO.',
  })
  @IsOptional()
  status?: StatusContribuinte;
}
