/* eslint-disable @typescript-eslint/no-unsafe-call */
import { IsPhoneNumber } from 'class-validator';

export class SendOtpDto {
  @IsPhoneNumber('BD')
  phone: string;
}
