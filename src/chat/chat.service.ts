/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { SendMessageDto } from './dto/send-message.dto';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

  async sendMessage(senderId: string, messageDto: SendMessageDto) {
    // Verify order exists
    const order = await this.prisma.order.findUnique({
      where: { id: messageDto.orderId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Verify sender is part of the order
    if (senderId !== order.customerId && senderId !== order.riderId) {
      throw new NotFoundException(
        'You are not authorized to send messages for this order',
      );
    }

    return this.prisma.chatMessage.create({
      data: {
        orderId: messageDto.orderId,
        senderId,
        message: messageDto.message,
      },
      include: {
        sender: {
          select: {
            id: true,
            fullName: true,
            role: true,
          },
        },
      },
    });
  }

  async getMessages(orderId: string, userId: string) {
    // Verify order exists and user is authorized
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (userId !== order.customerId && userId !== order.riderId) {
      throw new NotFoundException(
        'You are not authorized to view messages for this order',
      );
    }

    return this.prisma.chatMessage.findMany({
      where: { orderId },
      include: {
        sender: {
          select: {
            id: true,
            fullName: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async deleteMessage(messageId: string, userId: string) {
    const message = await this.prisma.chatMessage.findUnique({
      where: { id: messageId },
    });

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    if (message.senderId !== userId) {
      throw new NotFoundException(
        'You are not authorized to delete this message',
      );
    }

    return this.prisma.chatMessage.delete({
      where: { id: messageId },
    });
  }
}
