import { IsNotEmpty, IsString } from 'class-validator';

export class CreateVehicleInformationDto {
  @IsNotEmpty()
  @IsString()
  vehicleModel: string;

  @IsNotEmpty()
  @IsString()
  vehicleType: string;

  @IsNotEmpty()
  @IsString()
  numberPlateNo: string;
}
