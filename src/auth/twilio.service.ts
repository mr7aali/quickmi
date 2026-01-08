/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Twilio } from 'twilio';

@Injectable()
export class TwilioService {
  private client: Twilio;
  private verifyServiceSid: string;

  constructor(private config: ConfigService) {
    const accountSid = this.config.get<string>('TWILIO_ACCOUNT_SID');
    const authToken = this.config.get<string>('TWILIO_AUTH_TOKEN');
    this.verifyServiceSid = this.config.get<string>(
      'TWILIO_VERIFY_SERVICE_SID',
    ) as string;

    if (!accountSid || !authToken || !this.verifyServiceSid) {
      throw new Error('Twilio env variables are missing');
    }

    this.client = new Twilio(accountSid, authToken);
  }

  // async sendOtp(phone: string) {
  //   try {
  //     return await this.client.verify.v2
  //       .services(this.verifyServiceSid)
  //       .verifications.create({
  //         to: phone,
  //         channel: 'sms',
  //       });
  //   } catch (error) {
  //     // throw new InternalServerErrorException(error);
  //     try {
  //       return await this.client.verify.v2
  //         .services(this.verifyServiceSid)
  //         .verifications.create({
  //           to: `whatsapp:${phone}`,
  //           channel: 'whatsapp',
  //         });
  //     } catch (err) {
  //       throw new InternalServerErrorException(error);
  //     }
  //   }
  // }

  async sendOtp(phone: string) {
    try {
      // 1️⃣ Try SMS first
      return await this.client.verify.v2
        .services(this.verifyServiceSid)
        .verifications.create({
          to: phone,
          channel: 'sms',
        });
    } catch (error: any) {
      // 2️⃣ Only fallback for Geo-Permission / blocked errors
      const isGeoBlocked =
        error?.code === 60200 ||
        error?.message?.includes('Geo-Permissions') ||
        error?.message?.includes('blocked');

      if (!isGeoBlocked) {
        throw new InternalServerErrorException('Failed to send OTP via SMS');
      }

      // 3️⃣ Fallback to WhatsApp
      try {
        return await this.client.verify.v2
          .services(this.verifyServiceSid)
          .verifications.create({
            // to: `whatsapp:${phone}`,
            to: phone,
            channel: 'whatsapp',
          });
      } catch (whatsAppError) {
        // 'Failed to send OTP via WhatsApp',
        throw new InternalServerErrorException(whatsAppError);
      }
    }
  }

  async verifyOtp(phone: string, code: string) {
    try {
      return await this.client.verify.v2
        .services(this.verifyServiceSid)
        .verificationChecks.create({
          to: phone,
          code,
        });
    } catch (error) {
      throw new InternalServerErrorException('OTP verification failed');
    }
  }
}
