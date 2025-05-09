import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsNotEmpty } from 'class-validator';

export class CreatePagamentoDto {
  @IsInt()
  @Type(() => Number)
  @IsNotEmpty()
  contribuinteId: number;

  @IsInt()
  @Type(() => Number)
  @IsNotEmpty()
  planoId: number;

  // Ainda precisamos desses dados para criar a assinatura
  @IsEnum(['PIX', 'BOLETO', 'CREDIT_CARD'], {
    message: 'O tipo de pagamento deve ser PIX, BOLETO ou CREDIT_CARD',
  })
  @IsNotEmpty()
  billingType: 'PIX' | 'BOLETO' | 'CREDIT_CARD';
}
