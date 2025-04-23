import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class ForgotPasswordDto {
  @IsString({ message: 'O CPF ou CNPJ deve ser uma string.' })
  @IsNotEmpty({ message: 'O CPF ou CNPJ é obrigatório.' })
  @Matches(/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$|^\d{3}\.\d{3}\.\d{3}-\d{2}$/, {
    message:
      'O CPF ou CNPJ está no formato inválido. Use xx.xxx.xxx/xxxx-xx para CNPJ ou xxx.xxx.xxx-xx para CPF.',
  })
  cpfCnpj: string;
}
