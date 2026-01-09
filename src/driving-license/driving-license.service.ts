/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  Injectable,
  ConflictException,
  NotFoundException,
  Inject,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CLOUDINARY } from 'src/cloudinary/cloudinary.module';
// import { CloudinaryService } from '../cloudinary/cloudinary.service';

@Injectable()
export class DrivingLicenseService {
  constructor(
    private prisma: PrismaService,
    @Inject(CLOUDINARY) private cloudinary: any,
  ) {}

  async create(data: {
    userId: string;
    licenseNo: string;
    pictureFrontUrl: string;
    pictureFrontPid: string;
    pictureBackUrl: string;
    pictureBackPid: string;
  }) {
    console.log(data, 'data.id');

    const isRiderExists = await this.prisma.riderProfile.findUnique({
      where: { userId: data.userId },
    });
    if (!isRiderExists) {
      throw new ConflictException('Rider not exists');
    }
    const exists = await this.prisma.drivingLicense.findUnique({
      where: { userId: data.userId },
    });

    if (exists) {
      throw new ConflictException('Driving license already exists');
    }

    return this.prisma.drivingLicense.create({ data });
  }

  async findBy(userId: string) {
    return this.prisma.drivingLicense.findUnique({
      where: { userId },
    });
  }
  // async deleteByUserId(userId: string) {
  //   return this.prisma.drivingLicense.findUnique({
  //     where: { userId },
  //   });
  // }

  // async deleteByUserId(userId: string) {
  //   const license = await this.prisma.drivingLicense.findUnique({
  //     where: { userId },
  //   });

  //   if (!license) {
  //     throw new NotFoundException('Driving license not found');
  //   }

  //   // 🔥 Delete images from Cloudinary
  //   await Promise.all([
  //     this.cloudinary.delete(license.pictureFrontPid),
  //     this.cloudinary.delete(license.pictureBackPid),
  //   ]);

  //   // 🗑️ Delete DB record
  //   await this.prisma.drivingLicense.delete({
  //     where: { userId },
  //   });

  //   return {
  //     message: 'Driving license and images deleted successfully',
  //   };
  // }

  async deleteByUserId(userId: string) {
    const license = await this.prisma.drivingLicense.findUnique({
      where: { userId },
    });

    if (!license) {
      throw new NotFoundException('Driving license not found');
    }

    // 🔥 Delete both images from Cloudinary
    await Promise.all([
      this.cloudinary.uploader.destroy(license.pictureFrontPid),
      this.cloudinary.uploader.destroy(license.pictureBackPid),
    ]);

    // 🗑️ Delete record from DB
    await this.prisma.drivingLicense.delete({
      where: { userId },
    });

    return {
      message: 'Driving license and images deleted successfully',
    };
  }

  async findAll() {
    return this.prisma.drivingLicense.findMany({});
  }
}
