import { IsString, IsNotEmpty } from 'class-validator';

export class CreateRiderProfileDto {
  @IsString()
  @IsNotEmpty()
  // riderType: string // 'BIKE' | 'PICKUP' | 'HUMAN_ERRAND'
  @IsString()
  @IsNotEmpty()
  vehicleNumber: string;
}
