/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateNotificationDto } from './dto/create-notification.dto';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  async createNotification(notificationDto: CreateNotificationDto) {
    if (notificationDto.userId) {
      // Single user notification
      return this.prisma.notification.create({
        data: {
          userId: notificationDto.userId,
          title: notificationDto.title,
          body: notificationDto.body,
        },
      });
    } else if (notificationDto.userIds && notificationDto.userIds.length > 0) {
      // Bulk notifications
      const notifications = notificationDto.userIds.map((userId) => ({
        userId,
        title: notificationDto.title,
        body: notificationDto.body,
      }));

      await this.prisma.notification.createMany({
        data: notifications,
      });

      return { message: `Sent ${notifications.length} notifications` };
    } else {
      // Broadcast to all users
      const users = await this.prisma.user.findMany({
        select: { id: true },
      });

      const notifications = users.map((user) => ({
        userId: user.id,
        title: notificationDto.title,
        body: notificationDto.body,
      }));

      await this.prisma.notification.createMany({
        data: notifications,
      });

      return { message: `Broadcast sent to ${notifications.length} users` };
    }
  }

  async getUserNotifications(userId: string) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getUnreadNotifications(userId: string) {
    return this.prisma.notification.findMany({
      where: {
        userId,
        isRead: false,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async markAsRead(notificationId: string, userId: string) {
    const notification = await this.prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    if (notification.userId !== userId) {
      throw new NotFoundException(
        'You are not authorized to mark this notification as read',
      );
    }

    return this.prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true },
    });
  }

  async markAllAsRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: {
        userId,
        isRead: false,
      },
      data: { isRead: true },
    });
  }

  async deleteNotification(notificationId: string, userId: string) {
    const notification = await this.prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    if (notification.userId !== userId) {
      throw new NotFoundException(
        'You are not authorized to delete this notification',
      );
    }

    return this.prisma.notification.delete({
      where: { id: notificationId },
    });
  }

  // Helper methods for system notifications
  async notifyOrderAccepted(orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { rider: true },
    });

    if (order) {
      await this.createNotification({
        userId: order.customerId,
        title: 'Order Accepted',
        body: `Your order has been accepted by ${order.rider?.fullName}`,
      });
    }
  }

  async notifyOrderCompleted(orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });

    if (order) {
      await this.createNotification({
        userId: order.customerId,
        title: 'Order Completed',
        body: 'Your order has been delivered successfully',
      });

      if (order.riderId) {
        await this.createNotification({
          userId: order.riderId,
          title: 'Delivery Completed',
          body: 'You have successfully completed the delivery',
        });
      }
    }
  }
}
