/* eslint-disable @typescript-eslint/no-unsafe-call */
import { IsString, IsPhoneNumber } from 'class-validator';

export class CreateUserDto {
  @IsString()
  fullName: string;
  @IsString()
  role: string;
  @IsPhoneNumber()
  phone: string;
}
