/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
// import { Injectable, NotFoundException, BadRequestException } from "@nestjs/common"
// import type { PrismaService } from "../prisma/prisma.service"
// import type { CreateMerchantProfileDto } from "./dto/create-merchant-profile.dto"
// import type { UpdateMerchantProfileDto } from "./dto/update-merchant-profile.dto"

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateMerchantProfileDto } from './dto/create-merchant-profile.dto';
import { UpdateMerchantProfileDto } from './dto/update-merchant-profile.dto';

@Injectable()
export class MerchantsService {
  constructor(private prisma: PrismaService) {}

  async createProfile(userId: string, createDto: CreateMerchantProfileDto) {
    // Check if user is verified
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { verifications: true },
    });

    if (!user?.isVerified) {
      throw new BadRequestException(
        'User must be verified before creating merchant profile',
      );
    }

    // Check if profile already exists
    const existing = await this.prisma.merchantProfile.findUnique({
      where: { userId },
    });

    if (existing) {
      throw new BadRequestException('Merchant profile already exists');
    }

    return this.prisma.merchantProfile.create({
      data: {
        userId,
        ...createDto,
      },
      include: {
        user: true,
      },
    });
  }

  findAll() {
    return this.prisma.merchantProfile.findMany({
      include: {
        user: true,
      },
    });
  }

  async findOne(userId: string) {
    const profile = await this.prisma.merchantProfile.findUnique({
      where: { userId },
      include: {
        user: true,
      },
    });

    if (!profile) {
      throw new NotFoundException('Merchant profile not found');
    }

    return profile;
  }

  async update(userId: string, updateDto: UpdateMerchantProfileDto) {
    return this.prisma.merchantProfile.update({
      where: { userId },
      data: updateDto,
      include: {
        user: true,
      },
    });
  }

  async approveProfile(userId: string) {
    return this.update(userId, { approved: true });
  }

  async getPendingApprovals() {
    return this.prisma.merchantProfile.findMany({
      where: { approved: false },
      include: {
        user: {
          include: {
            verifications: true,
          },
        },
      },
    });
  }
}
