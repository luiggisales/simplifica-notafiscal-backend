import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginRequestBody {
  @IsEmail({}, { message: 'Digite um email válido' })
  email: string;

  @IsString({ message: 'Informe sua senha!' })
  @IsNotEmpty({ message: 'Preencha o campo de Senha' })
  senha: string;

  @IsNotEmpty({ message: 'Preencha o campo de deviceId' })
  deviceId: string;
}
