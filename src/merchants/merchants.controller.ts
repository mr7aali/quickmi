/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
// import { Controller, Get, Post, Patch, Param } from "@nestjs/common"
// import type { MerchantsService } from "./merchants.service"
// import type { CreateMerchantProfileDto } from "./dto/create-merchant-profile.dto"
// import type { UpdateMerchantProfileDto } from "./dto/update-merchant-profile.dto"
import { Controller, Get, Param, Patch, Post } from '@nestjs/common';
import type { Request } from 'express';
import { UpdateMerchantProfileDto } from './dto/update-merchant-profile.dto';
import { CreateMerchantProfileDto } from './dto/create-merchant-profile.dto';
import { MerchantsService } from './merchants.service';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';

@Controller('merchants')
export class MerchantsController {
  constructor(private readonly merchantsService: MerchantsService) {}

  @Post('profile')
  createProfile(
    req: Request,
    createDto: CreateMerchantProfileDto,
    @CurrentUser() user: any,
  ) {
    return this.merchantsService.createProfile(user?.sub, createDto);
  }

  @Get()
  findAll() {
    return this.merchantsService.findAll();
  }

  @Get('pending')
  getPendingApprovals() {
    return this.merchantsService.getPendingApprovals();
  }

  @Get(':userId')
  findOne(@Param('userId') userId: string) {
    return this.merchantsService.findOne(userId);
  }

  @Patch(':userId')
  update(@Param('userId') userId: string, updateDto: UpdateMerchantProfileDto) {
    return this.merchantsService.update(userId, updateDto);
  }

  @Post(':userId/approve')
  approveProfile(@Param('userId') userId: string) {
    return this.merchantsService.approveProfile(userId);
  }
}
