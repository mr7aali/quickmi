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

@Injectable()
export class NationalIdService {
  constructor(
    private prisma: PrismaService,
    @Inject(CLOUDINARY) private cloudinary: any,
  ) {}

  async create(data: {
    userId: string;
    idNum: string;
    pictureFrontUrl: string;
    pictureFrontPid: string;
    pictureBackUrl: string;
    pictureBackPid: string;
  }) {
    console.log(data, 'national-id data');

    const isRiderExists = await this.prisma.riderProfile.findUnique({
      where: { userId: data.userId },
    });

    if (!isRiderExists) {
      throw new ConflictException('Rider not exists');
    }

    const exists = await this.prisma.nationalId.findUnique({
      where: { userId: data.userId },
    });

    if (exists) {
      throw new ConflictException('National ID already exists');
    }

    return this.prisma.nationalId.create({
      data: {
        userId: data.userId,
        IdNum: data.idNum,
        pictureFrontUrl: data.pictureFrontUrl,
        pictureFrontPid: data.pictureFrontPid,
        pictureBackUrl: data.pictureBackUrl,
        pictureBackPid: data.pictureBackPid,
      },
    });
  }

  async findBy(userId: string) {
    return this.prisma.nationalId.findUnique({
      where: { userId },
    });
  }

  async deleteByUserId(userId: string) {
    const nationalId = await this.prisma.nationalId.findUnique({
      where: { userId },
    });

    if (!nationalId) {
      throw new NotFoundException('National ID not found');
    }

    // 🔥 Delete both images from Cloudinary
    await Promise.all([
      this.cloudinary.uploader.destroy(nationalId.pictureFrontPid),
      this.cloudinary.uploader.destroy(nationalId.pictureBackPid),
    ]);

    // 🗑️ Delete record from DB
    await this.prisma.nationalId.delete({
      where: { userId },
    });

    return {
      message: 'National ID and images deleted successfully',
    };
  }

  async findAll() {
    return this.prisma.nationalId.findMany({});
  }
}
