/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { File } from 'multer';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { CLOUDINARY_STORAGE } from '../cloudinary/cloudinary.module';

@Controller('users')
export class UsersController {
  constructor(
    private usersService: UsersService,
    @Inject(CLOUDINARY_STORAGE) private readonly storage: any,
  ) {}

  // READ ALL
  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  profile(@CurrentUser() user: any) {
    return this.usersService.profile(user?.sub);
  }

  // READ ONE
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Post()
  create(@Body() data: CreateUserDto) {
    return this.usersService.create(data);
  }

  // UPDATE
  @Patch(':id')
  update(@Param('id') id: string, @Body() data: UpdateUserDto) {
    return this.usersService.update(id, data);
  }

  // ==================== PROFILE IMAGE ENDPOINTS ====================

  // UPLOAD/UPDATE PROFILE IMAGE
  @UseGuards(JwtAuthGuard)
  @Post('profile-image')
  @UseInterceptors(FileInterceptor('profileImage'))
  async uploadProfileImage(
    @CurrentUser() user: any,
    @UploadedFile() file: File,
  ) {
    if (!file) {
      throw new BadRequestException('Profile image is required');
    }

    return this.usersService.uploadProfileImage(user.sub, {
      profileImag: file.path,
      profileImagPid: file.filename,
    });
  }

  // UPDATE PROFILE IMAGE FOR SPECIFIC USER (Admin use)
  @Patch(':id/profile-image')
  @UseInterceptors(FileInterceptor('profileImage'))
  async updateUserProfileImage(
    @Param('id') userId: string,
    @UploadedFile() file: File,
  ) {
    if (!file) {
      throw new BadRequestException('Profile image is required');
    }

    return this.usersService.uploadProfileImage(userId, {
      profileImag: file.path,
      profileImagPid: file.filename,
    });
  }
  // REMOVE PROFILE IMAGE FOR SPECIFIC USER (Admin use)
  // @Delete(':id/profile-image')
  // async removeUserProfileImage(@Param('id') userId: string) {
  //   return this.usersService.removeProfileImage(userId);
  // }
  // REMOVE PROFILE IMAGE (Current User)
  @UseGuards(JwtAuthGuard)
  @Delete('profile-image')
  async removeProfileImage(@CurrentUser() user: any) {
    console.log(user);
    return this.usersService.removeProfileImage(user.sub);
  }

  // DELETE
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
