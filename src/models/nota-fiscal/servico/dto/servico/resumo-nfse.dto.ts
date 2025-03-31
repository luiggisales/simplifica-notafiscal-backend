import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class ResumoNfseDto {
  @ApiProperty({
    description: 'Mês (1 a 12)',
    required: false,
    example: 3,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(12)
  month?: number;

  @ApiProperty({
    description: 'Ano (ex.: 2025)',
    required: false,
    example: 2025,
  })
  @IsOptional()
  @IsInt()
  @Min(2000)
  year?: number;
}
