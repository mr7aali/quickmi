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
  constructor(private readonly prisma: PrismaService) {}

  /* ---------------- AMOUNT ---------------- */

  private calculateAmount(
    pickupLat: number,
    pickupLng: number,
    dropLat: number,
    dropLng: number,
  ): number {
    const R = 6371;
    const dLat = ((dropLat - pickupLat) * Math.PI) / 180;
    const dLng = ((dropLng - pickupLng) * Math.PI) / 180;

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((pickupLat * Math.PI) / 180) *
        Math.cos((dropLat * Math.PI) / 180) *
        Math.sin(dLng / 2) ** 2;

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return 500 + c * R * 100;
  }

  /* ---------------- CREATE ORDER ---------------- */

  async create(customerId: string, dto: CreateOrderDto) {
    const restriction = await this.prisma.restriction.findFirst({
      where: {
        userId: customerId,
        restrictedUntil: { gte: new Date() },
      },
    });

    if (restriction) {
      throw new BadRequestException('You are restricted');
    }

    const amount = this.calculateAmount(
      dto.pickupLat,
      dto.pickupLng,
      dto.dropLat,
      dto.dropLng,
    );

    const order = await this.prisma.order.create({
      data: {
        customerId,
        ...dto,
        amount,
        status: 'WAITING_FOR_RIDER',
      },
    });

    await this.rotateRider(order.id);
    return order;
  }

  /* ---------------- ROTATION CORE ---------------- */

  async rotateRider(orderId: string) {
    await this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id: orderId } });

      if (!order || order.status !== 'WAITING_FOR_RIDER') return;

      // expire old offers
      await tx.riderOffer.updateMany({
        where: {
          orderId,
          status: 'PENDING',
          expiresAt: { lt: new Date() },
        },
        data: { status: 'EXPIRED' },
      });

      const activeOffer = await tx.riderOffer.findFirst({
        where: {
          orderId,
          status: 'PENDING',
          expiresAt: { gt: new Date() },
        },
      });

      if (activeOffer) return;

      const usedRiders = await tx.riderOffer.findMany({
        where: { orderId },
        select: { riderId: true },
      });

      const nextRider = await tx.user.findFirst({
        where: {
          role: 'RIDER',
          isBlocked: false,
          id: { notIn: usedRiders.map((r) => r.riderId) },
        },
      });

      if (!nextRider) {
        await tx.order.update({
          where: { id: orderId },
          data: { status: 'EXPIRED' },
        });
        return;
      }

      await tx.riderOffer.create({
        data: {
          orderId,
          riderId: nextRider.id,
          status: 'PENDING',
          expiresAt: new Date(Date.now() + 20_000),
        },
      });

      await tx.order.update({
        where: { id: orderId },
        data: { status: 'RIDER_OFFERED' },
      });

      // 🔔 websocket notify rider
    });
  }

  /* ---------------- RIDER RESPONSE ---------------- */

  async riderResponse({
    orderId,
    riderId,
    action,
    bidPrice,
  }: {
    orderId: string;
    riderId: string;
    action: 'ACCEPT' | 'BID' | 'REJECT';
    bidPrice?: number;
  }) {
    await this.prisma.$transaction(async (tx) => {
      const offer = await tx.riderOffer.findFirst({
        where: {
          orderId,
          riderId,
          status: 'PENDING',
          expiresAt: { gt: new Date() },
        },
      });

      if (!offer) {
        throw new BadRequestException('Offer expired');
      }

      if (action === 'REJECT') {
        await tx.riderOffer.update({
          where: { id: offer.id },
          data: { status: 'REJECTED' },
        });

        await tx.order.update({
          where: { id: orderId },
          data: { status: 'WAITING_FOR_RIDER' },
        });

        return;
      }

      await tx.riderOffer.update({
        where: { id: offer.id },
        data: {
          status: action === 'BID' ? 'BID' : 'ACCEPTED',
          bidPrice,
        },
      });

      await tx.order.update({
        where: { id: orderId },
        data: { status: 'RIDER_RESPONDED' },
      });

      // 🔔 notify merchant
    });

    await this.rotateRider(orderId);
  }

  /* ---------------- MERCHANT DECISION ---------------- */

  async merchantAccept(orderId: string, offerId: string) {
    await this.prisma.order.update({
      where: { id: orderId },
      data: { status: 'MERCHANT_ACCEPTED' },
    });

    // 🔔 notify rider
  }

  async merchantReject(orderId: string, offerId: string) {
    await this.prisma.riderOffer.update({
      where: { id: offerId },
      data: { status: 'MERCHANT_REJECTED' },
    });

    await this.prisma.order.update({
      where: { id: orderId },
      data: { status: 'WAITING_FOR_RIDER' },
    });

    await this.rotateRider(orderId);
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

  /* ---------------- RIDER FINAL CONFIRM ---------------- */

  async riderConfirm(orderId: string, riderId: string) {
    await this.prisma.$transaction(async (tx) => {
      const offer = await tx.riderOffer.findFirst({
        where: {
          orderId,
          riderId,
          status: { in: ['ACCEPTED', 'BID'] },
        },
      });

      if (!offer) {
        throw new BadRequestException('No accepted offer');
      }

      await tx.riderOffer.update({
        where: { id: offer.id },
        data: { status: 'CONFIRMED' },
      });

      await tx.order.update({
        where: { id: orderId },
        data: {
          riderId,
          status: 'ASSIGNED',
          amount: offer.bidPrice ?? undefined,
        },
      });
    });
  }

  // CURD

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
}
