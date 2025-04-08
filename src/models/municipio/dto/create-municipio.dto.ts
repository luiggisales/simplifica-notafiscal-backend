import { IsNotEmpty, IsString, Length, Matches } from 'class-validator';

export class CreateMunicipioDto {
  @IsString({ message: 'O código IBGE deve ser uma string' })
  @IsNotEmpty({ message: 'O código IBGE é obrigatório' })
  @Matches(/^\d{7}$/, {
    message: 'O código IBGE deve ter exatamente 7 dígitos',
  })
  codigoIbge: string;

  @IsString({ message: 'O nome do município deve ser uma string' })
  @Length(1, 100, {
    message: 'O nome do município deve ter entre 1 e 100 caracteres',
  })
  @IsNotEmpty({ message: 'O nome do município é obrigatório' })
  nome: string;

  @IsString({ message: 'A UF deve ser uma string' })
  @Length(2, 2, { message: 'A UF deve ter exatamente 2 caracteres' })
  @Matches(/^[A-Z]{2}$/, {
    message: 'A UF deve conter apenas letras maiúsculas (ex.: CE)',
  })
  @IsNotEmpty({ message: 'A UF é obrigatória' })
  uf: string;
}
