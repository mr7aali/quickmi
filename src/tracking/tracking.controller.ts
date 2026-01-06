import { Controller, Get, Post, Delete } from '@nestjs/common';
import { TrackingService } from './tracking.service';
import type { UpdateLocationDto } from './dto/update-location.dto';

@Controller('tracking')
export class TrackingController {
  constructor(private readonly trackingService: TrackingService) {}

  @Post(':orderId')
  updateLocation(orderId: string, locationDto: UpdateLocationDto) {
    return this.trackingService.updateLocation(orderId, locationDto);
  }

  @Get(':orderId')
  getLocation(orderId: string) {
    return this.trackingService.getLocation(orderId);
  }

  @Delete(':orderId')
  deleteTracking(orderId: string) {
    return this.trackingService.deleteTracking(orderId);
  }
}
