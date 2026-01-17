/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import * as crypto from 'crypto';
import axios from 'axios';

@Injectable()
export class PaystackService {
  private readonly paystackSecretKey: string;
  private readonly paystackBaseUrl = 'https://api.paystack.co';

  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
  ) {
    this.paystackSecretKey = this.config.get('PAYSTACK_SECRET_KEY') as string;
  }

  // Initialize payment for wallet topup
  async initializeWalletTopup(
    {
      userId,
      amount,
      email,
      orderId,
    }: {
      userId: string;
      amount: number;
      email: string;
      orderId: string;
    },
    // amount?: number,
    // email?: string,
  ) {
    try {
      const reference = this.generateReference();
      const amountInKobo = Math.round(amount * 100); // Convert to kobo

      const response = await axios.post(
        `${this.paystackBaseUrl}/transaction/initialize`,
        {
          email,
          amount: amountInKobo,
          reference,
          callback_url: `${this.config.get('APP_URL')}/payment/verify`,
          metadata: {
            userId,
            type: 'WALLET_TOPUP',
            orderId,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${this.paystackSecretKey}`,
            'Content-Type': 'application/json',
          },
        },
      );

      // Save transaction to database
      try {
        await this.prisma.paystackTransaction.create({
          data: {
            userId,
            orderId,
            reference,
            amount,
            status: 'pending',
            paystackResponse: response.data,
            metadata: {
              type: 'WALLET_TOPUP',
            },
          },
        });
      } catch (err) {
        console.log('Error saving transaction:', err);
      }

      return {
        authorizationUrl: response.data.data.authorization_url,
        accessCode: response.data.data.access_code,
        reference,
      };
    } catch (error) {
      console.log(error);
      throw new InternalServerErrorException(
        'Failed to initialize payment: ' + error.message,
      );
    }
  }

  // Initialize payment for order
  async initializeOrderPayment(
    userId: string,
    orderId: string,
    amount: number,
    email: string,
  ) {
    try {
      const reference = this.generateReference();
      const amountInKobo = Math.round(amount * 100);

      const response = await axios.post(
        `${this.paystackBaseUrl}/transaction/initialize`,
        {
          email,
          amount: amountInKobo,
          reference,
          callback_url: `${this.config.get('APP_URL')}/payment/verify`,
          metadata: {
            userId,
            orderId,
            type: 'ORDER_PAYMENT',
          },
        },
        {
          headers: {
            Authorization: `Bearer ${this.paystackSecretKey}`,
            'Content-Type': 'application/json',
          },
        },
      );

      await this.prisma.paystackTransaction.create({
        data: {
          userId,
          orderId,
          reference,
          amount,
          status: 'pending',
          paystackResponse: response.data,
          metadata: {
            type: 'ORDER_PAYMENT',
          },
        },
      });

      return {
        authorizationUrl: response.data.data.authorization_url,
        accessCode: response.data.data.access_code,
        reference,
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to initialize order payment: ' + error.message,
      );
    }
  }

  // Verify payment
  async verifyPayment(reference: string) {
    try {
      const response = await axios.get(
        `${this.paystackBaseUrl}/transaction/verify/${reference}`,
        {
          headers: {
            Authorization: `Bearer ${this.paystackSecretKey}`,
          },
        },
      );

      const { data } = response.data;

      // Update transaction in database
      const transaction = await this.prisma.paystackTransaction.update({
        where: { reference },
        data: {
          status: data.status,
          paymentChannel: data.channel,
          authorizationCode: data.authorization?.authorization_code,
          paystackResponse: data,
        },
      });

      // If successful, process the payment
      if (data.status === 'success') {
        await this.processSuccessfulPayment(transaction);
      }

      return {
        status: data.status,
        amount: data.amount / 100,
        reference: data.reference,
        paidAt: data.paid_at,
      };
    } catch (error) {
      throw new BadRequestException(
        'Payment verification failed: ' + error.message,
      );
    }
  }

  // Process successful payment
  private async processSuccessfulPayment(transaction: any) {
    const metadata = transaction.metadata as any;

    if (metadata.type === 'WALLET_TOPUP') {
      // Credit user wallet
      await this.prisma.$transaction(async (tx) => {
        // Update or create wallet
        await tx.wallet.upsert({
          where: { userId: transaction.userId },
          create: {
            userId: transaction.userId,
            balance: transaction.amount,
          },
          update: {
            balance: {
              increment: transaction.amount,
            },
          },
        });

        // Create wallet transaction record
        await tx.walletTransaction.create({
          data: {
            userId: transaction.userId,
            type: 'CREDIT',
            amount: transaction.amount,
            reference: transaction.reference,
            status: 'COMPLETED',
          },
        });
      });
    } else if (metadata.type === 'ORDER_PAYMENT') {
      // Process order payment
      await this.prisma.$transaction(async (tx) => {
        // Update order
        await tx.order.update({
          where: { id: transaction.orderId },
          data: {
            payableAmount: transaction.amount,
          },
        });

        // Create wallet transaction record
        await tx.walletTransaction.create({
          data: {
            userId: transaction.userId,
            orderId: transaction.orderId,
            type: 'DEBIT',
            amount: transaction.amount,
            reference: transaction.reference,
            status: 'COMPLETED',
          },
        });
      });
    }
  }

  // Handle webhook
  async handleWebhook(payload: any, signature: string) {
    // Verify webhook signature
    const hash = crypto
      .createHmac('sha512', this.paystackSecretKey)
      .update(JSON.stringify(payload))
      .digest('hex');

    if (hash !== signature) {
      throw new BadRequestException('Invalid webhook signature');
    }

    // Log webhook
    await this.prisma.paystackWebhookLog.create({
      data: {
        event: payload.event,
        data: payload,
      },
    });

    // Process webhook event
    switch (payload.event) {
      case 'charge.success':
        await this.verifyPayment(payload.data.reference);
        break;
      case 'charge.failed':
        await this.prisma.paystackTransaction.update({
          where: { reference: payload.data.reference },
          data: { status: 'failed' },
        });
        break;
      default:
        console.log('Unhandled webhook event:', payload.event);
    }

    return { message: 'Webhook processed' };
  }

  // Generate unique reference
  private generateReference(): string {
    return `TXN_${Date.now()}_${crypto.randomBytes(8).toString('hex')}`;
  }

  // Get transaction by reference
  async getTransaction(reference: string) {
    return this.prisma.paystackTransaction.findUnique({
      where: { reference },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        order: true,
      },
    });
  }

  // Get user transactions
  async getUserTransactions(userId: string) {
    return this.prisma.paystackTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        order: {
          select: {
            id: true,
            pickupAddress: true,
            dropoffAddress: true,
          },
        },
      },
    });
  }
}
