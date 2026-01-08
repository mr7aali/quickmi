/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma/prisma.service';
import { TwilioService } from './twilio.service';
import { JWTPayload } from 'src/@types/jwt';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private twilio: TwilioService,
    private jwt: JwtService,
    private config: ConfigService,
  ) {}

  // ================= SEND OTP =================
  async sendOtp(phone: string) {
    const result = await this.twilio.sendOtp(phone);
    return { message: 'OTP sent successfully', result };
  }

  // ================= VERIFY OTP =================
  async verifyOtp(phone: string, code: string) {
    const isProduction = this.config.get<string>('NODE_ENV') !== 'development';

    if (isProduction) {
      const result = await this.twilio.verifyOtp(phone, code);
      if (result.status !== 'approved') {
        throw new UnauthorizedException('Invalid OTP');
      }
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
    } else {
      await this.prisma.user.update({
        where: {
          phone,
        },
        data: {
          isVerified: true,
        },
      });
    }

    return this.issueTokens(user.id, user.role);
  }

  // ================= TOKEN ISSUER =================
  private async issueTokens(userId: string, role: string) {
    const payload: JWTPayload = {
      sub: userId,
      role,
    };

    const accessToken = this.jwt.sign(payload, {
      // expiresIn: '15m',
      expiresIn: '365d',
    });

    const refreshToken = this.jwt.sign(payload, {
      secret: this.config.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: '365d',
    });

    const hash = await bcrypt.hash(refreshToken, 10);

    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshTokenHash: hash },
    });

    return {
      accessToken,
      refreshToken,
    };
  }

  // ================= REFRESH TOKEN =================
  async refreshTokens(userId: string, refreshToken: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.refreshTokenHash) {
      throw new UnauthorizedException();
    }

    const isValid = await bcrypt.compare(refreshToken, user.refreshTokenHash);

    if (!isValid) {
      throw new UnauthorizedException();
    }

    return this.issueTokens(user.id, user.role);
  }

  // ================= LOGOUT =================
  async logout(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshTokenHash: null },
    });
  }
}
