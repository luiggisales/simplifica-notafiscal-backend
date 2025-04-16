import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';

export enum TimeRange {
  SEVEN_DAYS = '7d',
  THIRTY_DAYS = '30d',
  NINETY_DAYS = '90d',
}

export class FindAllNfseHistoricoDto {
  @ApiProperty({
    enum: TimeRange,
    description: 'Intervalo de tempo para o histórico',
    default: TimeRange.THIRTY_DAYS,
  })
  @IsEnum(TimeRange)
  @IsOptional()
  timeRange: TimeRange = TimeRange.THIRTY_DAYS; // Default pra 30 dias
}
