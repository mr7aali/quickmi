/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { DrivingLicenseController } from './driving-license.controller';
import { DrivingLicenseService } from './driving-license.service';
import {
  CloudinaryModule,
  CLOUDINARY_STORAGE,
} from '../cloudinary/cloudinary.module';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [
    CloudinaryModule,
    PrismaModule,
    MulterModule.registerAsync({
      imports: [CloudinaryModule],
      inject: [CLOUDINARY_STORAGE],
      useFactory: (storage: any) => ({
        storage,
      }),
    }),
  ],
  controllers: [DrivingLicenseController],
  providers: [DrivingLicenseService],
})
export class DrivingLicenseModule {}
