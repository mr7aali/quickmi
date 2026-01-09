/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { User } from 'src/generated/prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { CLOUDINARY } from 'src/cloudinary/cloudinary.module';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(CLOUDINARY) private cloudinary: any,
  ) {}

  async create(data: Partial<User>) {
    const payload = data as User;
    return await this.prisma.user.create({
      data: payload,
    });
  }

  // READ ALL
  async findAll() {
    return await this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        riderProfile: true,
      },
    });
  }

  // READ ONE
  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async profile(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { riderProfile: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  // UPDATE
  async update(id: string, data: UpdateUserDto) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return await this.prisma.user.update({
      where: { id },
      data,
    });
  }

  // DELETE
  async remove(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // 🔥 Delete profile image from Cloudinary if exists
    if (user.profileImagPid) {
      await this.cloudinary.uploader.destroy(user.profileImagPid);
    }

    return await this.prisma.user.delete({
      where: { id },
    });
  }

  // ==================== PROFILE IMAGE METHODS ====================

  // UPLOAD/UPDATE PROFILE IMAGE
  async uploadProfileImage(
    userId: string,
    imageData: {
      profileImag: string;
      profileImagPid: string;
    },
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // 🔥 Delete old profile image from Cloudinary if exists
    if (user.profileImagPid) {
      await this.cloudinary.uploader.destroy(user.profileImagPid);
    }

    // ✅ Update with new profile image
    return await this.prisma.user.update({
      where: { id: userId },
      data: {
        profileImag: imageData.profileImag,
        profileImagPid: imageData.profileImagPid,
      },
    });
  }

  // REMOVE PROFILE IMAGE
  async removeProfileImage(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    console.log(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.profileImagPid) {
      throw new NotFoundException('User has no profile image');
    }

    // 🔥 Delete profile image from Cloudinary
    await this.cloudinary.uploader.destroy(user.profileImagPid);

    // ✅ Clear profile image fields
    return await this.prisma.user.update({
      where: { id: userId },
      data: {
        profileImag: '',
        profileImagPid: '',
      },
    });
  }
}
