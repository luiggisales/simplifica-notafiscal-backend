import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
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
  @IsNotEmpty({ message: 'O campo "discriminacao" não pode estar vazio.' })
  discriminacao: string;

  @IsNumber({}, { message: 'O campo "aliquota" deve ser um número.' })
  @IsOptional()
  aliquota?: number;
}

export class TomadorDto {
  @IsString({ message: 'O campo "cpfCnpj" deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo "cpfCnpj" não pode estar vazio.' })
  cpfCnpj: string;

  @IsString({ message: 'O campo "nome" deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo "nome" não pode estar vazio.' })
  nome: string;

  @IsString({ message: 'O campo "endereco" deve ser uma string.' })
  @IsOptional()
  endereco?: string;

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

  @IsArray({ message: 'O campo "servicos" deve ser um array.' })
  @IsNotEmpty({ message: 'O campo "servicos" não pode estar vazio.' })
  servicos: ServicoDto[];

  @IsString({ message: 'O campo "timeZone" deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo "timeZone" não pode estar vazio.' })
  timeZone: string;

  @IsBoolean({ message: 'O campo "issRetido" deve ser um booleano.' })
  @IsOptional()
  issRetido?: boolean;

  @IsNotEmpty({ message: 'O campo "tomador" não pode estar vazio.' })
  tomador: TomadorDto;
}
