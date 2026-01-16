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
import { CallGateway } from 'src/call/call.gateway';
// import { CancelOrderDto } from './dto/cancel-order.dto';
// import type { PrismaService } from "../prisma/prisma.service"
// import type { CreateOrderDto } from "./dto/create-order.dto"
// import type { UpdateOrderDto } from "./dto/update-order.dto"
// import type { CancelOrderDto } from "./dto/cancel-order.dto"
@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gateway: CallGateway, // Inject gateway
  ) {}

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
        fareAmount: amount,
        status: 'WAITING_FOR_RIDER',
      },
    });
    // 🔔 Notify customer
    this.gateway.notifyUser(customerId, 'order:created', {
      orderId: order.id,
      status: order.status,
      amount: order.fareAmount,
    });
    await this.rotateRider(order.id);
    return order;
  }

  /* ---------------- ROTATION CORE ---------------- */

  async rotateRider(orderId: string) {
    let nextRiderId: string | null = null;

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

        // 🔔 Notify customer order expired
        this.gateway.notifyUser(order.customerId, 'order:expired', {
          orderId,
          reason: 'No riders available',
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

      nextRiderId = nextRider.id;
    });

    // 🔔 Notify rider about new offer (outside transaction)
    if (nextRiderId) {
      const offer = await this.prisma.riderOffer.findFirst({
        where: { orderId, riderId: nextRiderId, status: 'PENDING' },
        include: { order: true },
      });

      if (offer) {
        this.gateway.notifyUser(nextRiderId, 'offer:new', {
          offerId: offer.id,
          orderId: offer.orderId,
          order: offer.order,
          expiresAt: offer.expiresAt,
          expiresIn: 20000, // milliseconds
        });
      }
    }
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
    let shouldRotate = false;
    let customerId: string | null = null;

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
        throw new BadRequestException('Offer expired or not found');
      }

      const order = await tx.order.findUnique({ where: { id: orderId } });
      customerId = order?.customerId || null;

      if (action === 'REJECT') {
        await tx.riderOffer.update({
          where: { id: offer.id },
          data: { status: 'REJECTED' },
        });

        await tx.order.update({
          where: { id: orderId },
          data: { status: 'WAITING_FOR_RIDER' },
        });

        shouldRotate = true;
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
    });

    // 🔔 Notify customer/merchant
    if (customerId && action !== 'REJECT') {
      this.gateway.notifyUser(customerId, 'rider:responded', {
        orderId,
        action,
        bidPrice,
        riderId,
      });

      // Also notify in order room
      this.gateway.notifyOrder(orderId, 'rider:responded', {
        action,
        bidPrice,
        riderId,
      });
    }

    if (shouldRotate) {
      await this.rotateRider(orderId);
    }
  }

  /* ---------------- MERCHANT DECISION ---------------- */

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async merchantAccept(orderId: string, offerId: string) {
    const offer = await this.prisma.riderOffer.findUnique({
      where: { id: offerId },
    });

    await this.prisma.order.update({
      where: { id: orderId },
      data: { status: 'MERCHANT_ACCEPTED' },
    });

    // 🔔 Notify rider
    if (offer) {
      this.gateway.notifyUser(offer.riderId, 'merchant:accepted', {
        orderId,
        offerId,
      });
    }
  }

  async merchantReject(orderId: string, offerId: string) {
    const offer = await this.prisma.riderOffer.findUnique({
      where: { id: offerId },
    });

    await this.prisma.riderOffer.update({
      where: { id: offerId },
      data: { status: 'MERCHANT_REJECTED' },
    });

    await this.prisma.order.update({
      where: { id: orderId },
      data: { status: 'WAITING_FOR_RIDER' },
    });

    // 🔔 Notify rider
    if (offer) {
      this.gateway.notifyUser(offer.riderId, 'merchant:rejected', {
        orderId,
        offerId,
      });
    }

    await this.rotateRider(orderId);
  }

  /* ---------------- RIDER FINAL CONFIRM ---------------- */

  async riderConfirm(orderId: string, riderId: string) {
    let customerId: string | null = null;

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

      const order = await tx.order.update({
        where: { id: orderId },
        data: {
          riderId,
          status: 'ASSIGNED',
          // amount: offer.bidPrice ?? undefined,
          payableAmount: offer.bidPrice ?? undefined,
        },
      });

      customerId = order.customerId;
    });

    // 🔔 Notify customer order is assigned
    if (customerId) {
      this.gateway.notifyUser(customerId, 'order:assigned', {
        orderId,
        riderId,
      });
    }

    // Notify order room
    this.gateway.notifyOrder(orderId, 'order:assigned', {
      riderId,
    });
  }

  // CURD OPERATIONS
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
  async findAllWithQuery(userId: string, role: string, query: any) {
    const {
      status,
      orderType,
      vehicleType,
      category,
      fromDate,
      toDate,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1,
      limit = 20,
    } = query;

    const skip = (page - 1) * limit;

    /* ---------------- WHERE CLAUSE ---------------- */
    const where: any = {};

    // Role-based access
    // if (role === 'CUSTOMER') {
    //   where.customerId = userId;
    // }

    // if (role === 'RIDER') {
    //   where.OR = [
    //     { riderId: userId },
    //     { riderId: null, status: 'WAITING_FOR_RIDER' },
    //   ];
    // }

    // Filters
    if (status) where.status = status;
    if (orderType) where.orderType = orderType;
    if (vehicleType) where.vehicleType = vehicleType;
    if (category) where.category = category;

    if (fromDate || toDate) {
      where.createdAt = {};
      if (fromDate) where.createdAt.gte = new Date(fromDate);
      if (toDate) where.createdAt.lte = new Date(toDate);
    }

    /* ---------------- QUERY ---------------- */
    const [data, total] = await this.prisma.$transaction([
      this.prisma.order.findMany({
        where,
        // include: {
        //   customer: true,
        //   rider: true,
        // },
        orderBy: {
          [sortBy]: sortOrder,
        },
        skip,
        take: limit,
      }),
      this.prisma.order.count({ where }),
    ]);

    return {
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      data,
    };
  }
}
