import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
export enum VehicleCategoryEnum {
  BIKE = 'BIKE',
  CAR = 'CAR',
  VAN = 'VAN',
}

export class CreateVehicleInformationDto {
  @IsNotEmpty()
  @IsString()
  vehicleModel: string;

  // @IsNotEmpty()
  // @IsString()
  // vehicleType: string;

  @IsNotEmpty()
  @IsString()
  numberPlateNo: string;

  @IsEnum(VehicleCategoryEnum)
  vehicleType: VehicleCategoryEnum; // 🔥 BIKE | CAR | VAN
}
