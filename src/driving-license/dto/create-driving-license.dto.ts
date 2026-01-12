import { IsNotEmpty, IsString } from 'class-validator';
export enum RiderType {
  BIKE = 'bike',
  CAR = 'car',
  CYCLE = 'cycle',
}
export class CreateDrivingLicenseDto {
  @IsString()
  @IsNotEmpty()
  licenseNo: string;

  @IsNotEmpty()
  riderType: RiderType;

  @IsString()
  vehicleNumber: string;
}
