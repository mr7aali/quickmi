/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */

import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UploadedFiles,
  UseInterceptors,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { Multer } from 'multer';

import { DrivingLicenseService } from './driving-license.service';
import { CreateDrivingLicenseDto } from './dto/create-driving-license.dto';
import { cloudinaryStorage } from 'cloudinary.config';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
// import { cloudinaryStorage } from '../cloudinary/cloudinary.storage';
@UseGuards(JwtAuthGuard)
@Controller('driving-license')
export class DrivingLicenseController {
  constructor(private readonly service: DrivingLicenseService) {}

  @Post()
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'pictureFront', maxCount: 1 },
        { name: 'pictureBack', maxCount: 1 },
      ],
      { storage: cloudinaryStorage },
    ),
  )
  async create(
    @Body() dto: CreateDrivingLicenseDto,
    @CurrentUser() user: any,
    @UploadedFiles()
    files: {
      pictureFront?: Multer.File[];
      pictureBack?: Multer.File[];
    },
  ) {
    if (!files?.pictureFront?.[0] || !files?.pictureBack?.[0]) {
      throw new BadRequestException(
        'Both pictureFront and pictureBack are required',
      );
    }

    return this.service.create({
      userId: user.sub,
      licenseNo: dto.licenseNo,
      pictureFont: files.pictureFront[0].path,
      pictureBack: files.pictureBack[0].path,
    });
  }

  @Get(':userId')
  getByUser(@Param('userId') userId: string) {
    return this.service.findByUser(userId);
  }
}
