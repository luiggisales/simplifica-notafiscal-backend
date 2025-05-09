import { IsNotEmpty, IsString } from 'class-validator';

export class UpdateCartaoDto {
  @IsNotEmpty()
  @IsString()
  creditCardToken: string;
}
