import { IsEnum, IsInt, IsOptional } from 'class-validator';

export class UpdateAssinaturaDto {
  @IsInt({ message: 'O planoId deve ser um número inteiro.' })
  planoId: number;

  @IsOptional()
  @IsEnum(['PIX', 'BOLETO', 'CREDIT_CARD'], {
    message: 'O tipo de pagamento deve ser PIX, BOLETO ou CREDIT_CARD',
  })
  billingType?: 'PIX' | 'BOLETO' | 'CREDIT_CARD';
}
