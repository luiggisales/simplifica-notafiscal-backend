/* eslint-disable @typescript-eslint/no-unused-vars */
import { Type } from 'class-transformer';
import {
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Validate,
  ValidateNested,
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

// Enum com os eventos de assinatura do Asaas
export enum AsaasSubscriptionEvent {
  SUBSCRIPTION_CREATED = 'SUBSCRIPTION_CREATED',
  SUBSCRIPTION_INACTIVATED = 'SUBSCRIPTION_INACTIVATED',
  SUBSCRIPTION_SPLIT_DISABLED = 'SUBSCRIPTION_SPLIT_DISABLED',
  SUBSCRIPTION_SPLIT_DIVERGENCE_BLOCK_FINISHED = 'SUBSCRIPTION_SPLIT_DIVERGENCE_BLOCK_FINISHED',
  SUBSCRIPTION_UPDATED = 'SUBSCRIPTION_UPDATED',
  SUBSCRIPTION_DELETED = 'SUBSCRIPTION_DELETED',
  SUBSCRIPTION_SPLIT_DIVERGENCE_BLOCK = 'SUBSCRIPTION_SPLIT_DIVERGENCE_BLOCK',
}

// Enum com os eventos de pagamento do Asaas
export enum AsaasPaymentEvent {
  PAYMENT_AUTHORIZED = 'PAYMENT_AUTHORIZED',
  PAYMENT_APPROVED_BY_RISK_ANALYSIS = 'PAYMENT_APPROVED_BY_RISK_ANALYSIS',
  PAYMENT_CREATED = 'PAYMENT_CREATED',
  PAYMENT_CONFIRMED = 'PAYMENT_CONFIRMED',
  PAYMENT_ANTICIPATED = 'PAYMENT_ANTICIPATED',
  PAYMENT_DELETED = 'PAYMENT_DELETED',
  PAYMENT_REFUNDED = 'PAYMENT_REFUNDED',
  PAYMENT_REFUND_DENIED = 'PAYMENT_REFUND_DENIED',
  PAYMENT_CHARGEBACK_REQUESTED = 'PAYMENT_CHARGEBACK_REQUESTED',
  PAYMENT_AWAITING_CHARGEBACK_REVERSAL = 'PAYMENT_AWAITING_CHARGEBACK_REVERSAL',
  PAYMENT_DUNNING_REQUESTED = 'PAYMENT_DUNNING_REQUESTED',
  PAYMENT_CHECKOUT_VIEWED = 'PAYMENT_CHECKOUT_VIEWED',
  PAYMENT_PARTIALLY_REFUNDED = 'PAYMENT_PARTIALLY_REFUNDED',
  PAYMENT_SPLIT_DIVERGENCE_BLOCK = 'PAYMENT_SPLIT_DIVERGENCE_BLOCK',
  PAYMENT_AWAITING_RISK_ANALYSIS = 'PAYMENT_AWAITING_RISK_ANALYSIS',
  PAYMENT_REPROVED_BY_RISK_ANALYSIS = 'PAYMENT_REPROVED_BY_RISK_ANALYSIS',
  PAYMENT_UPDATED = 'PAYMENT_UPDATED',
  PAYMENT_RECEIVED = 'PAYMENT_RECEIVED',
  PAYMENT_OVERDUE = 'PAYMENT_OVERDUE',
  PAYMENT_RESTORED = 'PAYMENT_RESTORED',
  PAYMENT_REFUND_IN_PROGRESS = 'PAYMENT_REFUND_IN_PROGRESS',
  PAYMENT_RECEIVED_IN_CASH_UNDONE = 'PAYMENT_RECEIVED_IN_CASH_UNDONE',
  PAYMENT_CHARGEBACK_DISPUTE = 'PAYMENT_CHARGEBACK_DISPUTE',
  PAYMENT_DUNNING_RECEIVED = 'PAYMENT_DUNNING_RECEIVED',
  PAYMENT_BANK_SLIP_VIEWED = 'PAYMENT_BANK_SLIP_VIEWED',
  PAYMENT_CREDIT_CARD_CAPTURE_REFUSED = 'PAYMENT_CREDIT_CARD_CAPTURE_REFUSED',
  PAYMENT_SPLIT_CANCELLED = 'PAYMENT_SPLIT_CANCELLED',
  PAYMENT_SPLIT_DIVERGENCE_BLOCK_FINISHED = 'PAYMENT_SPLIT_DIVERGENCE_BLOCK_FINISHED',
}

// Validação personalizada para eventos de assinatura e pagamento
@ValidatorConstraint({ name: 'isAsaasEvent', async: false })
class IsAsaasEventConstraint implements ValidatorConstraintInterface {
  validate(value: any, args: ValidationArguments) {
    const subscriptionEvents = Object.values(AsaasSubscriptionEvent);
    const paymentEvents = Object.values(AsaasPaymentEvent);
    return subscriptionEvents.includes(value) || paymentEvents.includes(value);
  }

  defaultMessage(args: ValidationArguments) {
    return 'Evento inválido. Deve ser um evento de assinatura ou pagamento válido.';
  }
}

// DTO simplificado para o objeto `subscription`
export class SubscriptionDto {
  @IsString()
  id: string;

  @IsString()
  @IsOptional()
  customer?: string;

  @IsNumber() // Alterado de @IsString() para @IsNumber()
  @IsOptional()
  value?: number;

  @IsString()
  @IsOptional()
  billingType?: string;

  @IsString()
  @IsOptional()
  cycle?: string;

  @IsString()
  @IsOptional()
  status?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  nextDueDate?: string;

  [key: string]: any;
}

// DTO simplificado para o objeto `payment`
class PaymentDto {
  @IsString()
  @IsOptional()
  id?: string;

  @IsString()
  @IsOptional()
  bankSlipUrl?: string;

  @IsString()
  @IsOptional()
  invoiceUrl?: string;

  @IsObject()
  @IsOptional()
  pixQrCode?: {
    payload?: string;
    expirationDate?: string;
  };

  [key: string]: any;
}

// DTO principal para Webhook do Asaas
export class AsaasWebhook {
  @IsString()
  id: string;

  @Validate(IsAsaasEventConstraint)
  event: AsaasSubscriptionEvent | AsaasPaymentEvent;

  @IsString()
  dateCreated: string;

  @ValidateNested()
  @Type(() => SubscriptionDto)
  @IsObject()
  @IsOptional()
  subscription?: SubscriptionDto;

  @ValidateNested()
  @Type(() => PaymentDto)
  @IsObject()
  @IsOptional()
  payment?: PaymentDto;
}
