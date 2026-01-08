/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { UpdateLocationDto } from './dto/update-location.dto';

@Injectable()
export class TrackingService {
  constructor(private prisma: PrismaService) {}

  async updateLocation(orderId: string, locationDto: UpdateLocationDto) {
    // Verify order exists
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Check if tracking record exists
    const existing = await this.prisma.liveTracking.findUnique({
      where: { orderId },
    });

    if (existing) {
      return this.prisma.liveTracking.update({
        where: { orderId },
        data: {
          lat: locationDto.lat,
          lng: locationDto.lng,
        },
      });
    }

    // Create new tracking record
    return this.prisma.liveTracking.create({
      data: {
        orderId,
        lat: locationDto.lat,
        lng: locationDto.lng,
      },
    });
  }

  async getLocation(orderId: string) {
    const tracking = await this.prisma.liveTracking.findUnique({
      where: { orderId },
      include: {
        order: {
          include: {
            rider: true,
          },
        },
      },
    });

    if (!tracking) {
      throw new NotFoundException('Tracking information not found');
    }

    return tracking;
  }

  async deleteTracking(orderId: string) {
    return this.prisma.liveTracking.delete({
      where: { orderId },
    });
  }
}
