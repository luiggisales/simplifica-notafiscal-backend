import {
  IsNotEmpty,
  IsOptional,
  IsPhoneNumber,
  IsString,
} from 'class-validator';

// Enum para tipos de recolhimento, caso seja necessário para validação
export enum TipoRecolhimento {
  MENSAL = 'MENSAL',
  TRIMESTRAL = 'TRIMESTRAL',
  ANUAL = 'ANUAL',
}

export class CreateContribuinteDto {
  @IsString()
  @IsNotEmpty()
  nome: string;

  @IsString()
  @IsNotEmpty()
  razao_social: string;

  @IsString()
  @IsNotEmpty()
  cnpj_cpf: string;

  @IsString()
  @IsOptional()
  logadouro?: string;

  @IsString()
  @IsOptional()
  numero_casa?: string;

  @IsString()
  @IsOptional()
  complemento?: string;

  @IsString()
  @IsOptional()
  bairro?: string;

  @IsString()
  @IsOptional()
  cep?: string;

  @IsPhoneNumber('BR')
  @IsOptional()
  telefone_comercial?: string;

  @IsPhoneNumber('BR')
  @IsOptional()
  telefone_celular?: string;

  @IsString()
  @IsOptional()
  uf?: string;

  @IsString()
  @IsOptional()
  municipio?: string;

  @IsString()
  @IsOptional()
  inscricao_municipal?: string;

  @IsString()
  @IsOptional()
  pis_pasep_nit?: string;

  @IsString()
  @IsOptional()
  faturamento?: string;

  @IsString()
  @IsOptional()
  tipo_recolhimento?: TipoRecolhimento;
}
