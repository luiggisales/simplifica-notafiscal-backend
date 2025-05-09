// src/pagamento/dto/asaas-webhook.dto.ts

import { Type } from 'class-transformer';
import {
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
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

// DTO simplificado para o objeto `subscription`
class SubscriptionDto {
  @IsString()
  id: string;

  @IsString()
  @IsOptional()
  customer?: string;

  [key: string]: any;
}

// DTO principal para Webhook de Assinatura
export class AsaasWebhook {
  @IsString()
  id: string;

  @IsEnum(AsaasSubscriptionEvent)
  event: AsaasSubscriptionEvent;

  @IsString()
  dateCreated: string;

  @ValidateNested()
  @Type(() => SubscriptionDto)
  @IsObject()
  subscription: SubscriptionDto;
}
