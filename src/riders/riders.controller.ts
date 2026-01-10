// import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { RidersService } from './riders.service';
// import { CreateRiderProfileDto } from './dto/create-rider-profile.dto';
import { UpdateRiderProfileDto } from './dto/update-rider-profile.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
// import { CreateRiderProfileDto } from './dto/create-rider-profile.dto';

@UseGuards(JwtAuthGuard)
@Controller('riders')
export class RidersController {
  constructor(private readonly ridersService: RidersService) {}

  @Post('profile')
  createProfile(
    @CurrentUser() user: any,
    // @Body() createDto: CreateRiderProfileDto,
  ) {
    console.log(user);
    return this.ridersService.createProfile(user.sub);
  }

  @Get()
  findAll() {
    return this.ridersService.findAll();
  }

  @Get('online')
  getOnlineRiders() {
    return this.ridersService.getOnlineRiders();
  }
  @Get('check-all-docsumtion')
  checkAllDocSumtion(@CurrentUser() user: any) {
    return this.ridersService.checkAllDocSumtion(user.sub);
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
  // @CurrentUser() user: any;  @Param('userId') userId: string :userId/
  @Post('toggle-online')
  toggleOnlineStatus(@CurrentUser() user: any) {
    return this.ridersService.toggleOnlineStatus(user.sub);
  }

  // @Post('switch-online')
  // switchOnlineStatatus(@CurrentUser() user: any) {
  //   return this.ridersService.toggleOnlineStatus();
  // }
}
