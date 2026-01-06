/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable } from '@nestjs/common';
import { User } from 'src/generated/prisma/client'; // Or Prisma.UserCreateInput if you use a DTO
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: Partial<User>) {
    // Consider using a DTO instead of the full User type
    const payload = data as User;
    return await this.prisma.user.create({
      data: payload,
    });
  }
}
