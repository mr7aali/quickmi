/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateRatingDto } from './dto/create-rating.dto';

@Injectable()
export class RatingsService {
  constructor(private prisma: PrismaService) {}

  async createRating(raterId: string, ratingDto: CreateRatingDto) {
    // Verify order exists and is completed
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const order = await this.prisma.order.findUnique({
      where: { id: ratingDto.orderId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.status !== 'COMPLETED') {
      throw new BadRequestException('Can only rate completed orders');
    }

    // Verify rater is part of the order
    if (raterId !== order.customerId && raterId !== order.riderId) {
      throw new BadRequestException(
        'You are not authorized to rate this order',
      );
    }

    // Check if already rated
    const existing = await this.prisma.rating.findFirst({
      where: {
        orderId: ratingDto.orderId,
        raterId,
        rateeId: ratingDto.rateeId,
      },
    });

    if (existing) {
      throw new BadRequestException('You have already rated this order');
    }

    const rating = await this.prisma.rating.create({
      data: {
        orderId: ratingDto.orderId,
        raterId,
        rateeId: ratingDto.rateeId,
        rating: ratingDto.rating,
        comment: ratingDto.comment,
      },
      include: {
        rater: {
          select: {
            id: true,
            fullName: true,
            role: true,
          },
        },
        ratee: {
          select: {
            id: true,
            fullName: true,
            role: true,
          },
        },
      },
    });

    // Update rider's average rating if ratee is a rider
    const riderProfile = await this.prisma.riderProfile.findUnique({
      where: { userId: ratingDto.rateeId },
    });

    if (riderProfile) {
      const allRatings = await this.prisma.rating.findMany({
        where: { rateeId: ratingDto.rateeId },
      });

      const avgRating =
        allRatings.reduce((sum, r) => sum + r.rating, 0) / allRatings.length;

      await this.prisma.riderProfile.update({
        where: { userId: ratingDto.rateeId },
        data: { rating: avgRating },
      });
    }

    return rating;
  }

  async getUserRatings(userId: string) {
    return this.prisma.rating.findMany({
      where: { rateeId: userId },
      include: {
        rater: {
          select: {
            id: true,
            fullName: true,
            role: true,
          },
        },
        order: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getOrderRatings(orderId: string) {
    return this.prisma.rating.findMany({
      where: { orderId },
      include: {
        rater: {
          select: {
            id: true,
            fullName: true,
            role: true,
          },
        },
        ratee: {
          select: {
            id: true,
            fullName: true,
            role: true,
          },
        },
      },
    });
  }

  async getAverageRating(userId: string) {
    const ratings = await this.prisma.rating.findMany({
      where: { rateeId: userId },
    });

    if (ratings.length === 0) {
      return { average: 0, count: 0 };
    }

    const average =
      ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;

    return { average, count: ratings.length };
  }
}
