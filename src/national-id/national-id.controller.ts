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
import { NationalIdService } from './national-id.service';
import { CreateNationalIdDto } from './dto/create-national-id.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { CLOUDINARY_STORAGE } from '../cloudinary/cloudinary.module';

@UseGuards(JwtAuthGuard)
@Controller('national-id')
export class NationalIdController {
  constructor(
    private service: NationalIdService,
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
    @Body() dto: CreateNationalIdDto,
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

    return this.service.create({
      userId: user.sub,
      idNum: dto.idNum,
      pictureFrontUrl: files.pictureFront[0].path,
      pictureFrontPid: files.pictureFront[0].filename,
      pictureBackUrl: files.pictureBack[0].path,
      pictureBackPid: files.pictureBack[0].filename,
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
