/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
// import type { CreateRiderProfileDto } from './dto/create-rider-profile.dto';
import type { UpdateRiderProfileDto } from './dto/update-rider-profile.dto';

@Injectable()
export class RidersService {
  constructor(private readonly prisma: PrismaService) {}

  async createProfile(userId: string) {
    // Check if user is verified
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { verifications: true },
    });

    if (!user?.isVerified) {
      throw new BadRequestException(
        'User must be verified before creating rider profile',
      );
    }

    // Check if profile already exists
    const existing = await this.prisma.riderProfile.findUnique({
      where: { userId },
    });

    if (existing) {
      throw new BadRequestException('Rider profile already exists');
    }

    return this.prisma.riderProfile.create({
      data: {
        userId,
      },
      include: {
        user: true,
        // drivingLicenses: true,
        // vehicleInformations: true,
      },
    });
  }

  async findAll() {
    return this.prisma.riderProfile.findMany({
      include: {
        user: true,
        // vehicleInformations: true,
      },
    });
  }
  async checkAllDocSumtion(usreId: string) {
    const drivingLicense = await this.prisma.drivingLicense.findUnique({
      where: { userId: usreId },
    });
    if (!drivingLicense) {
      throw new NotFoundException('Driving license not found.');
    }
    const nationalId = await this.prisma.nationalId.findUnique({
      where: { userId: usreId },
    });
    if (!nationalId) {
      throw new NotFoundException('National Id not found.');
    }
    const vachialInfo = await this.prisma.vehicleInformation.findUnique({
      where: { userId: usreId },
    });
    if (!vachialInfo) {
      throw new NotFoundException('VehicleInfo not found.');
    }
    const user = await this.prisma.user.findUnique({
      where: { id: usreId },
      select: {
        profileImag: true,
      },
    });

    if (user && user?.profileImag.length < 3) {
      throw new NotFoundException('Profile picture not found.');
    }
    return {
      isAllDocSumbitDone: true,
    };
  }

  async findOne(userId: string) {
    const profile = await this.prisma.riderProfile.findUnique({
      where: { userId },
      include: {
        user: {
          include: {
            ratingsReceived: true,
          },
        },
        drivingLicenses: true,
        nationalId: true,
        vehicleInformations: true,
      },
    });

    if (!profile) {
      throw new NotFoundException('Rider profile not found');
    }

    return profile;
  }

  async update(userId: string, updateDto: UpdateRiderProfileDto) {
    return this.prisma.riderProfile.update({
      where: { userId },
      data: updateDto,
      include: {
        user: true,
      },
    });
  }

  async toggleOnlineStatus(userId: string) {
    const profile = await this.findOne(userId);
    return this.update(userId, { isOnline: !profile.isOnline });
  }

  async getOnlineRiders() {
    return this.prisma.riderProfile.findMany({
      where: { isOnline: true },
      include: {
        user: true,
      },
    });
  }

  async updateRating(userId: string) {
    const ratings = await this.prisma.rating.findMany({
      where: { rateeId: userId },
    });

    if (ratings.length === 0) return;

    const avgRating =
      ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;

    return this.update(userId, { rating: avgRating });
  }

  // async switchOnlineStatatus({
  //   userId,
  //   isOnline,
  // }: {
  //   userId: string;
  //   isOnline: boolean;
  // }) {
  //   return await this.prisma.riderProfile.update({
  //     where: {
  //       userId,
  //     },
  //     data: {
  //       isOnline: isOnline,
  //     },
  //   });
  // }
}
