import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, Length } from 'class-validator';

export class CnpjQueryDto {
  @IsNotEmpty()
  @IsString()
  @Length(14, 14)
  @Transform(({ value }) => value.trim().replace(/\D/g, '') as string)
  cnpj: string;
}
