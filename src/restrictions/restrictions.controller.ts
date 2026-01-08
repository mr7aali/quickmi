import { Controller, Get, Post, Delete } from '@nestjs/common';
import { RestrictionsService } from './restrictions.service';
import type { CreateRestrictionDto } from './dto/create-restriction.dto';

@Controller('restrictions')
export class RestrictionsController {
  constructor(private readonly restrictionsService: RestrictionsService) {}

  @Post()
  createRestriction(restrictionDto: CreateRestrictionDto) {
    return this.restrictionsService.createRestriction(restrictionDto);
  }

  @Get('user/:userId')
  getActiveRestrictions(userId: string) {
    return this.restrictionsService.getActiveRestrictions(userId);
  }

  @Get()
  getAllRestrictions() {
    return this.restrictionsService.getAllRestrictions();
  }

  @Delete(':restrictionId')
  liftRestriction(restrictionId: string) {
    return this.restrictionsService.liftRestriction(restrictionId);
  }

  @Post('block/:userId')
  blockUser(userId: string, body: { reason: string }) {
    return this.restrictionsService.blockUser(userId, body.reason);
  }

  @Post('unblock/:userId')
  unblockUser(userId: string) {
    return this.restrictionsService.unblockUser(userId);
  }
}
