import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  Min,
} from 'class-validator';

export enum TipoPlano {
  MENSAL = 'MENSAL',
  ANUAL = 'ANUAL',
}

export class CreatePlanoDto {
  @IsEnum(TipoPlano, { message: 'O tipo do plano deve ser MENSAL ou ANUAL' })
  tipo: TipoPlano;

  @IsString({ message: 'O titulo do plano deve ser um texto' })
  @IsNotEmpty({ message: 'O titulo do plano é obrigatória' })
  titulo: string;

  @IsString({ message: 'A descrição do plano deve ser um texto' })
  @IsNotEmpty({ message: 'A descrição do plano é obrigatória' })
  descricao: string;

  @IsNumber({}, { message: 'O valor do plano deve ser um número válido' })
  @Min(0, { message: 'O valor do plano deve ser maior ou igual a 0' })
  valor: number;

  @IsArray({ message: 'Os itens devem ser um array de textos' })
  @ArrayNotEmpty({ message: 'Os itens do plano são obrigatórios' })
  @IsString({ each: true, message: 'Cada item deve ser uma string' })
  itens: string[];

  @IsBoolean({ message: 'O campo destaque deve ser verdadeiro ou falso' })
  destaque: boolean;

  @IsBoolean({ message: 'O campo ativo deve ser verdadeiro ou falso' })
  ativo: boolean;

  @IsNumber({}, { message: 'A ordem de exibição deve ser um número válido' })
  @IsPositive({ message: 'A ordem de exibição deve ser um número positivo' })
  ordem_exibicao: number;
}
