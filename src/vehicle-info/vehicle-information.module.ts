/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
// import { VehicleInformationController } from './vehicle-information.controller';
// import { VehicleInformationService } from './vehicle-information.service';
import {
  CloudinaryModule,
  CLOUDINARY_STORAGE,
} from '../cloudinary/cloudinary.module';
import { PrismaModule } from '../prisma/prisma.module';
import { VehicleInformationController } from './vehicle-information.controller';
import { VehicleInformationService } from './vehicle-information.service';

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
  controllers: [VehicleInformationController],
  providers: [VehicleInformationService],
})
export class VehicleInformationModule {}
