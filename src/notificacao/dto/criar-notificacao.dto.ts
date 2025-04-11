import { TipoNotificacao } from '@prisma/client';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';

export class CriarNotificacaoDto {
  @IsEnum(TipoNotificacao)
  tipo: TipoNotificacao;

  @IsString()
  @IsNotEmpty()
  mensagem: string;
}
