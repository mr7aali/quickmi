/* eslint-disable @typescript-eslint/no-unused-vars */
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Twilio } from 'twilio';

@Injectable()
export class TwilioService {
  private client: Twilio;

  constructor() {
    this.client = new Twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN,
    );
  }

  async sendOtp(phone: string) {
    try {
      return await this.client.verify.v2
        .services(process.env.TWILIO_VERIFY_SERVICE_SID as string)
        .verifications.create({
          to: phone,
          channel: 'sms',
        });
    } catch (error) {
      throw new InternalServerErrorException('Failed to send OTP');
    }
  }

  async verifyOtp(phone: string, code: string) {
    try {
      return await this.client.verify.v2
        .services(process.env.TWILIO_VERIFY_SERVICE_SID as string)
        .verificationChecks.create({
          to: phone,
          code,
        });
    } catch (error) {
      throw new InternalServerErrorException('OTP verification failed');
    }
  }
}
