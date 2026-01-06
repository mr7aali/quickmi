/* eslint-disable @typescript-eslint/no-unsafe-call */
import { IsString, IsPhoneNumber, IsEnum } from 'class-validator';

export enum Role {
  ADMIN = 'ADMIN',
  USER = 'USER',
  RIDER = 'RIDER',
}

export class CreateUserDto {
  @IsString()
  fullName: string;
  @IsEnum(Role, { message: 'role must be ADMIN | USER | RIDER' })
  role: Role;
  @IsPhoneNumber()
  phone: string;
}
