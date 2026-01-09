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
  Delete,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import type { File } from 'multer';
import { VehicleInformationService } from './vehicle-information.service';
// import { CreateVehicleInformationDto } from './dto/create-vehicle-information.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { CLOUDINARY_STORAGE } from '../cloudinary/cloudinary.module';
import { CreateVehicleInformationDto } from './dto/vehicle-information.dto';

@UseGuards(JwtAuthGuard)
@Controller('vehicle-information')
export class VehicleInformationController {
  constructor(
    private service: VehicleInformationService,
    @Inject(CLOUDINARY_STORAGE) private readonly storage: any,
  ) {}

  @Post()
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'regNumImage', maxCount: 1 },
      { name: 'vehicleNumPlateImage', maxCount: 1 },
    ]),
  )
  async create(
    @Body() dto: CreateVehicleInformationDto,
    @CurrentUser() user: any,
    @UploadedFiles()
    files: {
      regNumImage?: File[];
      vehicleNumPlateImage?: File[];
    },
  ) {
    if (!files?.regNumImage?.[0] || !files?.vehicleNumPlateImage?.[0]) {
      throw new BadRequestException(
        'Both regNumImage and vehicleNumPlateImage are required',
      );
    }

    return this.service.create({
      userId: user.sub,
      vehicleModel: dto.vehicleModel,
      vehicleType: dto.vehicleType,
      numberPlateNo: dto.numberPlateNo,
      regNumImage: files.regNumImage[0].path,
      regNumImagePid: files.regNumImage[0].filename,
      vehicleNumPlateImage: files.vehicleNumPlateImage[0].path,
      vehicleNumPlateImagePid: files.vehicleNumPlateImage[0].filename,
    });
  }

  @Get()
  getByAllUser() {
    return this.service.findAll();
  }

  @Get(':userId')
  getByUser(@Param('userId') userId: string) {
    return this.service.findBy(userId);
  }

  @Delete(':userId')
  delete(@Param('userId') userId: string) {
    return this.service.deleteByUserId(userId);
  }
}
