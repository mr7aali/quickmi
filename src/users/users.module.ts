/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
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
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
