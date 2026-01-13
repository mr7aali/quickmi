/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CallStatus, CallType } from './call.types';

@Injectable()
export class CallService {
  constructor(private prisma: PrismaService) {}

  async startCall(orderId: string, callerId: string, type: CallType) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });
    //  || !order.riderId
    if (!order) {
      throw new ForbiddenException('Order not accepted yet');
    }

    const receiverId =
      callerId === order.customerId ? order.riderId : order.customerId;

    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return this.prisma.callSession.create({
      data: {
        orderId,
        callerId,
        receiverId: receiverId ? receiverId : 'w3fwrowieodosij',
        type,
        status: CallStatus.RINGING,
      },
    });
  }

  async acceptCall(callId: string) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return this.prisma.callSession.update({
      where: { id: callId },
      data: { status: CallStatus.ACTIVE },
    });
  }

  async endCall(callId: string) {
    return this.prisma.callSession.update({
      where: { id: callId },
      data: {
        status: CallStatus.ENDED,
        endedAt: new Date(),
      },
    });
  }
}
