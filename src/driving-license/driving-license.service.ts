/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DrivingLicenseService {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    userId: string;
    licenseNo: string;
    pictureFrontUrl: string;
    pictureFrontPid: string;
    pictureBackUrl: string;
    pictureBackPid: string;
  }) {
    const exists = await this.prisma.drivingLicense.findUnique({
      where: { userId: data.userId },
    });

    if (exists) {
      throw new ConflictException('Driving license already exists');
    }

    return this.prisma.drivingLicense.create({ data });
  }

  async findByUser(userId: string) {
    return this.prisma.drivingLicense.findUnique({
      where: { userId },
    });
  }
  async findAllUser() {
    return this.prisma.drivingLicense.findMany({});
  }
}
