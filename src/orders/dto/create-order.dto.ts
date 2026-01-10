import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsDateString,
  IsEnum,
} from 'class-validator';
import { VehicleCategoryEnum } from 'src/vehicle-info/dto/vehicle-information.dto';

export class CreateOrderDto {
  @IsString()
  @IsNotEmpty()
  orderType: string; // 'DELIVERY' | 'RIDE' | 'ERRAND'

  @IsString()
  @IsNotEmpty()
  category: string; // 'PACKAGE' | 'BIKE' | 'HUMAN_ERRAND'

  @IsString()
  @IsNotEmpty()
  pickupAddress: string;

  @IsString()
  @IsNotEmpty()
  dropoffAddress: string;

  @IsNumber()
  @IsNotEmpty()
  pickupLat: number;

  @IsNumber()
  @IsNotEmpty()
  pickupLng: number;

  @IsNumber()
  @IsNotEmpty()
  dropLat: number;

  @IsNumber()
  @IsNotEmpty()
  dropLng: number;

  @IsOptional()
  @IsDateString()
  scheduledTime?: string;
  @IsEnum(VehicleCategoryEnum)
  vehicleType: VehicleCategoryEnum;
}
