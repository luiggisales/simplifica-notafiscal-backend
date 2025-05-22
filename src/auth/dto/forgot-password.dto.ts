import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class ForgotPasswordDto {
  @IsString({ message: 'O E-mail deve ser uma string.' })
  @IsNotEmpty({ message: 'O E-mail é obrigatório.' })
  @IsEmail({}, { message: 'Digite um E-mail válido.' })
  email: string;
}
