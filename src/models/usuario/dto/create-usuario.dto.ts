import { Role } from '@prisma/client';
import { IsEmail, IsNotEmpty, IsOptional, MinLength } from 'class-validator';

export class CreateUsuarioDto {
  @IsEmail()
  email: string;

  @IsNotEmpty()
  @MinLength(6)
  senha: string;

  @IsNotEmpty()
  @MinLength(6)
  confirmacao_senha: string;

  @IsEmail()
  @IsNotEmpty()
  confirmacao_email: string;

  @IsOptional()
  role?: Role;
}
