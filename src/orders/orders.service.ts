/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { CancelOrderDto } from './dto/cancel-order.dto';
// import type { PrismaService } from "../prisma/prisma.service"
// import type { CreateOrderDto } from "./dto/create-order.dto"
// import type { UpdateOrderDto } from "./dto/update-order.dto"
// import type { CancelOrderDto } from "./dto/cancel-order.dto"

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  // Calculate delivery amount based on distance
  private calculateAmount(
    pickupLat: number,
    pickupLng: number,
    dropLat: number,
    dropLng: number,
  ): number {
    // Simple distance calculation (Haversine formula)
    const R = 6371; // Radius of Earth in km
    const dLat = ((dropLat - pickupLat) * Math.PI) / 180;
    const dLng = ((dropLng - pickupLng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((pickupLat * Math.PI) / 180) *
        Math.cos((dropLat * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    // Base fare + per km rate
    const baseFare = 500;
    const perKmRate = 100;
    return baseFare + distance * perKmRate;
  }

  async create(customerId: string, createOrderDto: CreateOrderDto) {
    // Check if user is restricted
    const restriction = await this.prisma.restriction.findFirst({
      where: {
        userId: customerId,
        restrictedUntil: { gte: new Date() },
      },
    });

    if (restriction) {
      throw new BadRequestException(
        'You are currently restricted from creating orders',
      );
    }

    const amount = this.calculateAmount(
      createOrderDto.pickupLat,
      createOrderDto.pickupLng,
      createOrderDto.dropLat,
      createOrderDto.dropLng,
    );

    return this.prisma.order.create({
      data: {
        customerId,
        ...createOrderDto,
        amount,
        status: 'PENDING',
      },
      include: {
        customer: true,
      },
    });
  }

  async findAll(userId?: string, role?: string) {
    if (role === 'RIDER') {
      return this.prisma.order.findMany({
        where: {
          OR: [{ riderId: userId }, { status: 'PENDING', riderId: null }],
        },
        include: {
          customer: true,
          rider: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    if (role === 'CUSTOMER') {
      return this.prisma.order.findMany({
        where: { customerId: userId },
        include: {
          customer: true,
          rider: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    return this.prisma.order.findMany({
      include: {
        customer: true,
        rider: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        customer: true,
        rider: true,
        proofs: true,
        liveTracking: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async update(id: string, updateOrderDto: UpdateOrderDto) {
    return this.prisma.order.update({
      where: { id },
      data: updateOrderDto,
      include: {
        customer: true,
        rider: true,
      },
    });
  }

  async acceptOrder(orderId: string, riderId: string) {
    // Check if rider is restricted
    const restriction = await this.prisma.restriction.findFirst({
      where: {
        userId: riderId,
        restrictedUntil: { gte: new Date() },
      },
    });

    if (restriction) {
      throw new BadRequestException(
        'You are currently restricted from accepting orders',
      );
    }
    const checkOwner = await this.prisma.order.findUnique({
      where: { id: orderId, customerId: riderId },
    });
    if (checkOwner) {
      throw new BadRequestException('You are own this order');
    }

    return this.prisma.order.update({
      where: { id: orderId },
      data: {
        riderId,
        status: 'ACCEPTED',
      },
      include: {
        customer: true,
        rider: true,
      },
    });
  }

  async cancelOrder(
    orderId: string,
    userId: string,
    cancelDto: CancelOrderDto,
  ) {
    const order = await this.findOne(orderId);

    // Create cancellation log
    await this.prisma.cancellationLog.create({
      data: {
        orderId,
        userId,
        reason: cancelDto.reason,
      },
    });

    // Check for consecutive cancellations
    const recentCancellations = await this.prisma.cancellationLog.findMany({
      where: {
        userId,
        createdAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 3,
    });

    // If 3 consecutive cancellations, apply restriction
    if (recentCancellations.length >= 3) {
      const isRider = order.riderId === userId;
      const restrictionDuration = isRider
        ? 7 * 24 * 60 * 60 * 1000
        : 24 * 60 * 60 * 1000; // 7 days for riders, 1 day for customers

      await this.prisma.restriction.create({
        data: {
          userId,
          reason: '3 consecutive cancellations',
          restrictedUntil: new Date(Date.now() + restrictionDuration),
        },
      });
    }

    return this.prisma.order.update({
      where: { id: orderId },
      data: { status: 'CANCELLED' },
    });
  }

  async addProof(
    orderId: string,
    proofType: string,
    imageUrl?: string,
    videoUrl?: string,
  ) {
    return this.prisma.orderProof.create({
      data: {
        orderId,
        proofType,
        imageUrl,
        videoUrl,
      },
    });
  }
}
