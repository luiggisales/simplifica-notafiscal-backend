import {
  RegimeTributario,
  StatusContribuinte,
  TipoRecolhimento,
} from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsNumberString,
  IsOptional,
  IsString,
  Matches,
  ValidateNested,
} from 'class-validator';

class CnaeSecundarioDto {
  @IsString()
  @IsNotEmpty()
  codigo: string;

  @IsString()
  @IsNotEmpty()
  descricao: string;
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

  @IsString({ message: 'O código IBGE do município deve ser uma string.' })
  @IsNotEmpty({ message: 'O código IBGE do município é obrigatório' })
  codigo_ibge: string;

  @IsString({ message: 'O CEP deve ser uma string.' })
  @IsOptional()
  cep?: string;

  @IsString({ message: 'O telefone comercial deve ser uma string.' })
  @IsOptional()
  telefone_comercial?: string;

  @IsString({ message: 'O telefone celular deve ser uma string.' })
  @IsOptional()
  telefone_celular?: string;

  @IsString({ message: 'A UF deve ser uma string.' })
  @IsOptional()
  uf?: string;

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

  @ValidateNested({ each: true })
  @Type(() => CnaeSecundarioDto)
  @IsOptional()
  cnaesSecundarios?: CnaeSecundarioDto[];

  @IsEnum(StatusContribuinte, {
    message: 'O status deve ser um dos seguintes: ATIVO, INATIVO.',
  })
  @IsOptional()
  status?: StatusContribuinte;
}
