/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Controller, Get, Post, Patch, Param, Body } from '@nestjs/common';
import { RidersService } from './riders.service';
import { CreateRiderProfileDto } from './dto/create-rider-profile.dto';
import { UpdateRiderProfileDto } from './dto/update-rider-profile.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';

// @UseGuards(JwtAuthGuard)
@Controller('riders')
export class RidersController {
  constructor(private readonly ridersService: RidersService) {}

  @Post('profile')
  createProfile(
    @CurrentUser() user: any,
    @Body() createDto: CreateRiderProfileDto,
  ) {
    return this.ridersService.createProfile(user.sub, createDto);
  }

  @Get()
  findAll() {
    return this.ridersService.findAll();
  }

  @Get('online')
  getOnlineRiders() {
    return this.ridersService.getOnlineRiders();
  }

  @Get(':userId')
  findOne(@Param('userId') userId: string) {
    return this.ridersService.findOne(userId);
  }

  @Patch(':userId')
  update(
    @Param('userId') userId: string,
    @Body() updateDto: UpdateRiderProfileDto,
  ) {
    return this.ridersService.update(userId, updateDto);
  }

  @Post(':userId/toggle-online')
  toggleOnlineStatus(@Param('userId') userId: string) {
    return this.ridersService.toggleOnlineStatus(userId);
  }
}
