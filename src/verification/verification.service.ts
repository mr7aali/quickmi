/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { SubmitVerificationDto } from './dto/submit-verification.dto';
import type { ApproveVerificationDto } from './dto/approve-verification.dto';

@Injectable()
export class VerificationService {
  constructor(private prisma: PrismaService) {}

  async submitVerification(
    userId: string,
    verificationDto: SubmitVerificationDto,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.prisma.userVerification.create({
      data: {
        userId,
        verificationType: verificationDto.verificationType,
        documentUrl: verificationDto.documentUrl,
        status: 'PENDING',
      },
      include: {
        user: true,
      },
    });
  }

  async getVerifications(userId: string) {
    return this.prisma.userVerification.findMany({
      where: { userId },
      orderBy: { verifiedAt: 'desc' },
    });
  }

  async getPendingVerifications() {
    return this.prisma.userVerification.findMany({
      where: { status: 'PENDING' },
      include: {
        user: true,
      },
      orderBy: { verifiedAt: 'desc' },
    });
  }

  async approveVerification(
    verificationId: string,
    approvalDto: ApproveVerificationDto,
  ) {
    const verification = await this.prisma.userVerification.findUnique({
      where: { id: verificationId },
    });

    if (!verification) {
      throw new NotFoundException('Verification not found');
    }

    const updated = await this.prisma.userVerification.update({
      where: { id: verificationId },
      data: {
        status: approvalDto.status,
        verifiedAt: new Date(),
      },
      include: {
        user: true,
      },
    });

    // If all verifications approved, mark user as verified
    if (approvalDto.status === 'APPROVED') {
      const allVerifications = await this.prisma.userVerification.findMany({
        where: { userId: verification.userId },
      });

      const allApproved = allVerifications.every(
        (v) => v.status === 'APPROVED',
      );

      if (allApproved) {
        await this.prisma.user.update({
          where: { id: verification.userId },
          data: { isVerified: true },
        });
      }
    }

    return updated;
  }
}
