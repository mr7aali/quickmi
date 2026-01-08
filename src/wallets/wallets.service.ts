/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FundWalletDto } from './dto/fund-wallet.dto';
import { ProcessPaymentDto } from './dto/process-payment.dto';

@Injectable()
export class WalletsService {
  constructor(private readonly prisma: PrismaService) {}

  async createWallet(userId: string) {
    const existing = await this.prisma.wallet.findUnique({
      where: { userId },
    });

    if (existing) return existing;

    return this.prisma.wallet.create({
      data: {
        userId,
        balance: 0,
      },
    });
  }

  async getWallet(userId: string) {
    const wallet = await this.prisma.wallet.findUnique({
      where: { userId },
    });

    if (!wallet) {
      return this.createWallet(userId);
    }

    return wallet;
  }

  async fundWallet(userId: string, fundDto: FundWalletDto) {
    await this.getWallet(userId);

    const transaction = await this.prisma.walletTransaction.create({
      data: {
        userId,
        type: 'CREDIT',
        amount: fundDto.amount,
        reference: fundDto.reference,
        status: 'COMPLETED',
      },
    });

    const updatedWallet = await this.prisma.wallet.update({
      where: { userId },
      data: {
        balance: {
          increment: fundDto.amount,
        },
      },
    });

    return { wallet: updatedWallet, transaction };
  }

  async processPayment(userId: string, paymentDto: ProcessPaymentDto) {
    const order = await this.prisma.order.findUnique({
      where: { id: paymentDto.orderId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (paymentDto.paymentMethod === 'WALLET') {
      const wallet = await this.getWallet(userId);

      if (wallet.balance.toNumber() < paymentDto.amount) {
        throw new BadRequestException('Insufficient wallet balance');
      }

      await this.prisma.wallet.update({
        where: { userId },
        data: {
          balance: {
            decrement: paymentDto.amount,
          },
        },
      });

      await this.prisma.walletTransaction.create({
        data: {
          userId,
          orderId: order.id,
          type: 'DEBIT',
          amount: paymentDto.amount,
          reference: `ORDER-${order.id}`,
          status: 'COMPLETED',
        },
      });

      if (order.riderId) {
        await this.creditRider(order.riderId, order.id, paymentDto.amount);
      }
    }

    if (
      paymentDto.paymentMethod === 'CASH' ||
      paymentDto.paymentMethod === 'CARD'
    ) {
      await this.prisma.walletTransaction.create({
        data: {
          userId,
          orderId: order.id,
          type: 'PAYMENT',
          amount: paymentDto.amount,
          reference:
            paymentDto.reference || `${paymentDto.paymentMethod}-${order.id}`,
          status: 'COMPLETED',
        },
      });

      if (order.riderId) {
        await this.creditRider(order.riderId, order.id, paymentDto.amount);
      }
    }

    return { message: 'Payment processed successfully' };
  }

  private async creditRider(riderId: string, orderId: string, amount: number) {
    await this.getWallet(riderId);

    await this.prisma.wallet.update({
      where: { userId: riderId },
      data: {
        balance: {
          increment: amount,
        },
      },
    });

    await this.prisma.walletTransaction.create({
      data: {
        userId: riderId,
        orderId,
        type: 'CREDIT',
        amount,
        reference: `EARNING-${orderId}`,
        status: 'COMPLETED',
      },
    });
  }

  getTransactionHistory(userId: string) {
    return this.prisma.walletTransaction.findMany({
      where: { userId },
      include: {
        order: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async withdrawFunds(userId: string, amount: number, bankDetails: string) {
    const wallet = await this.getWallet(userId);

    if (wallet.balance.toNumber() < amount) {
      throw new BadRequestException('Insufficient balance');
    }

    const transaction = await this.prisma.walletTransaction.create({
      data: {
        userId,
        type: 'WITHDRAWAL',
        amount,
        reference: `WITHDRAWAL-${bankDetails}-${Date.now()}`,
        status: 'PENDING',
      },
    });

    await this.prisma.wallet.update({
      where: { userId },
      data: {
        balance: {
          decrement: amount,
        },
      },
    });

    return { transaction, message: 'Withdrawal initiated' };
  }
}
