import { IsOptional, IsBoolean, IsNumber } from 'class-validator';

export class UpdateRiderProfileDto {
  @IsOptional()
  @IsBoolean()
  isOnline?: boolean;
  @IsOptional()
  @IsNumber()
  rating?: number;
}
