/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
// import { PrismaService } from '../prisma/prisma.service';
import { FirebaseService } from '../firebase/firebase.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { JWTPayload } from 'src/@types/jwt';
// import { Role } from 'src/generated/prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private firebase: FirebaseService,
    private jwt: JwtService,
  ) {}

  async verifyOtp(idToken: string) {
    const decoded = await this.firebase.verifyIdToken(idToken);

    const phone = decoded.phone_number;
    if (!phone) {
      return;
    }
    let user = await this.prisma.user.findUnique({
      where: { phone },
    });

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          fullName: 'new usr',
          phone,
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
