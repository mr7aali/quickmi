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
  Inject,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import type { File } from 'multer';
import { DrivingLicenseService } from './driving-license.service';
import { CreateDrivingLicenseDto } from './dto/create-driving-license.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { CLOUDINARY_STORAGE } from '../cloudinary/cloudinary.module';

@UseGuards(JwtAuthGuard)
@Controller('driving-license')
export class DrivingLicenseController {
  constructor(
    private service: DrivingLicenseService,
    @Inject(CLOUDINARY_STORAGE) private readonly storage: any,
  ) {}

  @Post()
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'pictureFront', maxCount: 1 },
      { name: 'pictureBack', maxCount: 1 },
    ]),
  )
  async create(
    @Body() dto: CreateDrivingLicenseDto,
    @CurrentUser() user: any,
    @UploadedFiles()
    files: {
      pictureFront?: File[];
      pictureBack?: File[];
    },
  ) {
    if (!files?.pictureFront?.[0] || !files?.pictureBack?.[0]) {
      throw new BadRequestException(
        'Both pictureFront and pictureBack are required',
      );
    }

    console.log('📁 Files uploaded:', {
      front: files.pictureFront[0].filename,
      back: files.pictureBack[0].filename,
    });

    // The path property contains the Cloudinary URL
    // return this.service.create({
    //   userId: user.sub,
    //   licenseNo: dto.licenseNo,
    //   pictureFont: files.pictureFront[0].path,
    //   pictureBack: files.pictureBack[0].path,
    // });

    return this.service.create({
      userId: user.sub,
      licenseNo: dto.licenseNo,
      pictureFrontUrl: files.pictureFront[0].path,
      pictureFrontPid: files.pictureFront[0].filename,
      pictureBackUrl: files.pictureBack[0].path,
      pictureBackPid: files.pictureBack[0].filename,
    });
  }

  @Get()
  getByAllUser() {
    return this.service.findAllUser();
  }
  @Get(':userId')
  getByUser(@Param('userId') userId: string) {
    return this.service.findByUser(userId);
  }
}
