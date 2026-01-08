import { Module } from '@nestjs/common';
import { DrivingLicenseController } from './driving-license.controller';
import { DrivingLicenseService } from './driving-license.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [DrivingLicenseController],
  providers: [DrivingLicenseService, PrismaService],
  exports: [DrivingLicenseService],
})
export class DrivingLicenseModule {}
