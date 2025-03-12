import { IsArray, IsNotEmpty, IsNumber, IsString } from 'class-validator';

// DTO para Nota Fiscal de Produto
export class CreateNotaFiscalProdutoDto {
  @IsString({ message: 'O campo "numero" deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo "numero" não pode estar vazio.' })
  numero: string;

  @IsString({ message: 'O campo "serie" deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo "serie" não pode estar vazio.' })
  serie: string;

  // @IsDate({ message: 'O campo "dataEmissao" deve ser uma data válida.' })
  // @IsNotEmpty({ message: 'O campo "dataEmissao" não pode estar vazio.' })
  // dataEmissao: Date;

  @IsString({ message: 'O campo "naturezaOperacao" deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo "naturezaOperacao" não pode estar vazio.' })
  naturezaOperacao: string;

  @IsNumber({}, { message: 'O campo "contribuinteId" deve ser um número.' })
  @IsNotEmpty({ message: 'O campo "contribuinteId" não pode estar vazio.' })
  contribuinteId: number;

  @IsArray({ message: 'O campo "produtos" deve ser um array.' })
  @IsNotEmpty({ message: 'O campo "produtos" não pode estar vazio.' })
  produtos: Array<{
    codigo: string;
    descricao: string;
    ncm: string;
    cfop: string;
    unidadeMedida: string;
    quantidade: number;
    valorUnitario: number;
  }>;

  @IsString({ message: 'O campo "timeZone" deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo "timeZone" não pode estar vazio.' })
  timeZone: string; // Fuso horário do cliente
}

// DTO para Nota Fiscal de Compra
export class CreateNotaFiscalCompraDto {
  @IsString({ message: 'O campo "numero" deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo "numero" não pode estar vazio.' })
  numero: string;

  @IsString({ message: 'O campo "serie" deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo "serie" não pode estar vazio.' })
  serie: string;

  @IsString({ message: 'O campo "naturezaOperacao" deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo "naturezaOperacao" não pode estar vazio.' })
  naturezaOperacao: string;

  @IsNumber({}, { message: 'O campo "contribuinteId" deve ser um número.' })
  @IsNotEmpty({ message: 'O campo "contribuinteId" não pode estar vazio.' })
  contribuinteId: number;

  @IsArray({ message: 'O campo "compras" deve ser um array.' })
  @IsNotEmpty({ message: 'O campo "compras" não pode estar vazio.' })
  compras: Array<{ descricao: string; valorTotal: number }>;

  @IsString({ message: 'O campo "timeZone" deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo "timeZone" não pode estar vazio.' })
  timeZone: string; // Fuso horário do cliente
}
