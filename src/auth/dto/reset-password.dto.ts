import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @IsString({ message: 'A senha atual deve ser uma string.' })
  @IsNotEmpty({ message: 'A senha atual é obrigatória.' })
  @MinLength(8)
  novaSenha: string;

  @IsString({ message: 'A confirmação da nova senha deve ser uma string.' })
  @IsNotEmpty({ message: 'A confirmação da nova senha é obrigatória.' })
  confirmacaoNovaSenha: string;

  @IsString({ message: 'O token deve ser uma string.' })
  @IsNotEmpty({ message: 'O token é obrigatório.' })
  token: string;
}
