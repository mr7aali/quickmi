import { IsNotEmpty, IsString } from 'class-validator';

export class CreateDrivingLicenseDto {
  @IsString()
  @IsNotEmpty()
  licenseNo: string;
}
