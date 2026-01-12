/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { NationalIdController } from './national-id.controller';
import { NationalIdService } from './national-id.service';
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
  controllers: [NationalIdController],
  providers: [NationalIdService],
})
export class NationalIdModule {}
