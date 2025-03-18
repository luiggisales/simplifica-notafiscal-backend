// dto/servico/create-nfs-e.dto.ts
import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsPositive,
} from 'class-validator';

export class ServicoDto {
  @IsString({ message: 'O campo "codigo" deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo "codigo" não pode estar vazio.' })
  codigo: string;

  @IsNumber({}, { message: 'O campo "valor" deve ser um número.' })
  @IsNotEmpty({ message: 'O campo "valor" não pode estar vazio.' })
  valor: number;

  @IsString({
    message: 'O campo "codigoTributacaoMunicipio" deve ser uma string.',
  })
  @IsOptional()
  codigoTributacaoMunicipio?: string;

  @IsString({ message: 'O campo "discriminacao" deve ser uma string.' })
  @IsOptional()
  discriminacao?: string;

  @IsNumber({}, { message: 'O campo "aliquota" deve ser um número.' })
  @IsOptional()
  aliquota?: number;

  @IsNumber({}, { message: 'O campo "valorDeducoes" deve ser um número.' })
  @IsOptional()
  valorDeducoes?: number;
}

export class TomadorDto {
  @IsString({ message: 'O campo "cpfCnpj" deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo "cpfCnpj" não pode estar vazio.' })
  cpfCnpj: string;

  @IsString({ message: 'O campo "razaoSocial" deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo "razaoSocial" não pode estar vazio.' })
  razaoSocial: string;

  @IsString({ message: 'O campo "nome" deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo "nome" não pode estar vazio.' })
  nome: string;

  @IsString({ message: 'O campo "tipoPessoa" deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo "tipoPessoa" não pode estar vazio.' })
  tipoPessoa: 'FISICA' | 'JURIDICA'; // Novo campo

  @IsString({ message: 'O campo "endereco" deve ser uma string.' })
  @IsOptional()
  endereco?: string;

  @IsString({ message: 'O campo "numero" deve ser uma string.' })
  @IsOptional()
  numero?: string;

  @IsString({ message: 'O campo "bairro" deve ser uma string.' })
  @IsOptional()
  bairro?: string;

  @IsNumber({}, { message: 'O código do município deve ser um número.' })
  @IsOptional()
  @IsPositive({ message: 'O código do município deve ser um valor positivo.' })
  codigo_municipio?: number;

  @IsString({ message: 'O campo "cidade" deve ser uma string.' })
  @IsOptional()
  cidade?: string;

  @IsString({ message: 'O campo "estado" deve ser uma string.' })
  @IsOptional()
  estado?: string;

  @IsString({ message: 'O campo "cep" deve ser uma string.' })
  @IsOptional()
  cep?: string;

  @IsString({ message: 'O campo "municipio" deve ser uma string.' })
  @IsOptional()
  municipio?: string;

  @IsString({ message: 'O campo "uf" deve ser uma string.' })
  @IsOptional()
  uf?: string;

  @IsString({ message: 'O campo "telefone" deve ser uma string.' })
  @IsOptional()
  telefone?: string;

  @IsString({ message: 'O campo "email" deve ser uma string.' })
  @IsOptional()
  email?: string;
}

export class CreateNotaFiscalServicoDto {
  @IsString({ message: 'O campo "numero" deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo "numero" não pode estar vazio.' })
  numero: string;

  @IsString({ message: 'O campo "serie" deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo "serie" não pode estar vazio.' })
  serie: string;

  @IsString({ message: 'O campo "naturezaOperacao" deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo "naturezaOperacao" não pode estar vazio.' })
  naturezaOperacao: string;

  @IsString({ message: 'O campo "discriminacao" deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo "discriminacao" não pode estar vazio.' })
  discriminacao: string;

  @IsNumber({}, { message: 'O campo "contribuinteId" deve ser um número.' })
  @IsNotEmpty({ message: 'O campo "contribuinteId" não pode estar vazio.' })
  contribuinteId: number;

  @IsNotEmpty({ message: 'O campo "tomador" não pode estar vazio.' })
  tomador: TomadorDto;

  @IsArray({ message: 'O campo "servicos" deve ser um array.' })
  @IsNotEmpty({ message: 'O campo "servicos" não pode estar vazio.' })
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
