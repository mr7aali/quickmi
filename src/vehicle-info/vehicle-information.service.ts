/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-return */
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
export class VehicleInformationService {
  constructor(
    private prisma: PrismaService,
    @Inject(CLOUDINARY) private cloudinary: any,
  ) {}

  async create(data: {
    userId: string;
    vehicleModel: string;
    vehicleType: string;
    numberPlateNo: string;
    regNumImage: string;
    regNumImagePid: string;
    vehicleNumPlateImage: string;
    vehicleNumPlateImagePid: string;
  }) {
    console.log(data, 'vehicle data');

    const isRiderExists = await this.prisma.riderProfile.findUnique({
      where: { userId: data.userId },
    });

    if (!isRiderExists) {
      throw new ConflictException('Rider not exists');
    }

    const exists = await this.prisma.vehicleInformation.findUnique({
      where: { userId: data.userId },
    });

    if (exists) {
      throw new ConflictException('Vehicle information already exists');
    }

    return this.prisma.vehicleInformation.create({
      data: {
        userId: data.userId,
        VehicleModel: data.vehicleModel,
        VehicleType: data.vehicleType,
        numberPlateNo: data.numberPlateNo,
        regNumImage: data.regNumImage,
        regNumImagePid: data.regNumImagePid,
        VehicleNumPlateImage: data.vehicleNumPlateImage,
        VehicleNumPlateImagePid: data.vehicleNumPlateImagePid,
      },
    });
  }

  async findBy(userId: string) {
    return this.prisma.vehicleInformation.findUnique({
      where: { userId },
    });
  }

  async deleteByUserId(userId: string) {
    const vehicle = await this.prisma.vehicleInformation.findUnique({
      where: { userId },
    });

    if (!vehicle) {
      throw new NotFoundException('Vehicle information not found');
    }

    // 🔥 Delete both images from Cloudinary
    await Promise.all([
      this.cloudinary.uploader.destroy(vehicle.regNumImagePid),
      this.cloudinary.uploader.destroy(vehicle.VehicleNumPlateImagePid),
    ]);

    // 🗑️ Delete record from DB
    await this.prisma.vehicleInformation.delete({
      where: { userId },
    });

    return {
      message: 'Vehicle information and images deleted successfully',
    };
  }

  async findAll() {
    return this.prisma.vehicleInformation.findMany({});
  }
}
