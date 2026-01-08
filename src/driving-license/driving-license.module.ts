import { Module } from '@nestjs/common';
import { DrivingLicenseController } from './driving-license.controller';
import { DrivingLicenseService } from './driving-license.service';
import { PrismaService } from '../prisma/prisma.service';
import { CloudinaryModule } from 'src/cloudinary/cloudinary.module';

@Module({
  imports: [CloudinaryModule],
  controllers: [DrivingLicenseController],
  providers: [DrivingLicenseService, PrismaService],
  exports: [DrivingLicenseService],
})
export class DrivingLicenseModule {}
