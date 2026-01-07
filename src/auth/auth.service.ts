import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma/prisma.service';
import { TwilioService } from './twilio.service';
import { JWTPayload } from 'src/@types/jwt';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private twilio: TwilioService,
    private jwt: JwtService,
  ) {}

  async sendOtp(phone: string) {
    await this.twilio.sendOtp(phone);
    return { message: 'OTP sent successfully' };
  }

  async verifyOtp(phone: string, code: string) {
    const result = await this.twilio.verifyOtp(phone, code);

    if (result.status !== 'approved') {
      throw new UnauthorizedException('Invalid OTP');
    }

    let user = await this.prisma.user.findUnique({
      where: { phone },
    });

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          phone,
          fullName: 'New User',
          role: 'USER',
          isVerified: true,
        },
      });
    }

    const payload: JWTPayload = {
      sub: user.id,
      role: user.role,
    };

    return {
      accessToken: this.jwt.sign(payload),
      user,
    };
  }
}
