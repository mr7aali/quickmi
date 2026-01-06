/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateRestrictionDto } from './dto/create-restriction.dto';

@Injectable()
export class RestrictionsService {
  constructor(private prisma: PrismaService) {}

  async createRestriction(restrictionDto: CreateRestrictionDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: restrictionDto.userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.prisma.restriction.create({
      data: {
        userId: restrictionDto.userId,
        reason: restrictionDto.reason,
        restrictedUntil: restrictionDto.restrictedUntil
          ? new Date(restrictionDto.restrictedUntil)
          : null,
      },
      include: {
        user: true,
      },
    });
  }

  async getActiveRestrictions(userId: string) {
    return this.prisma.restriction.findMany({
      where: {
        userId,
        OR: [
          { restrictedUntil: { gte: new Date() } },
          { restrictedUntil: null },
        ],
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAllRestrictions() {
    return this.prisma.restriction.findMany({
      include: {
        user: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async liftRestriction(restrictionId: string) {
    const restriction = await this.prisma.restriction.findUnique({
      where: { id: restrictionId },
    });

    if (!restriction) {
      throw new NotFoundException('Restriction not found');
    }

    return this.prisma.restriction.delete({
      where: { id: restrictionId },
    });
  }

  async blockUser(userId: string, reason: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { isBlocked: true },
    });

    return this.createRestriction({
      userId,
      reason: `BLOCKED: ${reason}`,
    });
  }

  async unblockUser(userId: string) {
    // Remove all active restrictions
    const restrictions = await this.getActiveRestrictions(userId);
    await Promise.all(restrictions.map((r) => this.liftRestriction(r.id)));

    return this.prisma.user.update({
      where: { id: userId },
      data: { isBlocked: false },
    });
  }
}
