/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { CreateRatingDto } from './dto/create-rating.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';

// import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

// @UseGuards(JwtAuthGuard)
@Controller('ratings')
export class RatingsController {
  constructor(private readonly ratingsService: RatingsService) {}

  @Post()
  createRating(@CurrentUser() user: any, @Body() ratingDto: CreateRatingDto) {
    return this.ratingsService.createRating(user.sub, ratingDto);
  }

  @Get('user/:userId')
  getUserRatings(@Param('userId') userId: string) {
    return this.ratingsService.getUserRatings(userId);
  }

  @Get('order/:orderId')
  getOrderRatings(@Param('orderId') orderId: string) {
    return this.ratingsService.getOrderRatings(orderId);
  }

  @Get('average/:userId')
  getAverageRating(@Param('userId') userId: string) {
    return this.ratingsService.getAverageRating(userId);
  }
}
