import { IsNotEmpty, IsString, Matches, MinLength } from 'class-validator';

export class UpdateSenhaDto {
  @IsString({ message: 'A senha atual deve ser uma string.' })
  @IsNotEmpty({ message: 'A senha atual é obrigatória.' })
  senha: string;

  @IsString({ message: 'A nova senha deve ser uma string.' })
  @IsNotEmpty({ message: 'A nova senha é obrigatória.' })
  @MinLength(8, { message: 'A nova senha deve ter pelo menos 8 caracteres.' })
  @Matches(/^(?=.*[a-zA-Z])(?=.*\d)/, {
    message: 'A nova senha deve conter pelo menos uma letra e um número.',
  })
  nova_senha: string;
}
