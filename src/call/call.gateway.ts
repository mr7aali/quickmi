/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { CallService } from './call.service';
import { CallType } from './call.types';

@WebSocketGateway({
  cors: {
    origin: true, // ✅ allow all
    credentials: true,
  },
})
export class CallGateway {
  @WebSocketServer()
  server: Server;

  constructor(private callService: CallService) {}

  // 🔹 Join order room
  @SubscribeMessage('join-order')
  handleJoin(
    @MessageBody() orderId: string,
    @ConnectedSocket() client: Socket,
  ) {
    client.join(orderId);
  }

  // 🔹 Start call
  @SubscribeMessage('call:start')
  async startCall(
    @MessageBody()
    data: { orderId: string; callerId: string; type: CallType },
    @ConnectedSocket() client: Socket,
  ) {
    const call = await this.callService.startCall(
      data.orderId,
      data.callerId,
      data.type,
    );

    this.server.to(data.orderId).emit('call:incoming', call);
  }

  // 🔹 Accept call
  @SubscribeMessage('call:accept')
  async acceptCall(@MessageBody() callId: string) {
    const call = await this.callService.acceptCall(callId);
    this.server.to(call.orderId).emit('call:accepted', call);
  }

  // 🔹 End call
  @SubscribeMessage('call:end')
  async endCall(@MessageBody() callId: string) {
    const call = await this.callService.endCall(callId);
    this.server.to(call.orderId).emit('call:ended', call);
  }

  // ==========================
  // 🔹 WebRTC SIGNALING EVENTS
  // ==========================

  @SubscribeMessage('webrtc:offer')
  handleOffer(
    @MessageBody() data: { orderId: string; offer: any },
    @ConnectedSocket() client: Socket,
  ) {
    client.to(data.orderId).emit('webrtc:offer', data.offer);
  }

  @SubscribeMessage('webrtc:answer')
  handleAnswer(
    @MessageBody() data: { orderId: string; answer: any },
    @ConnectedSocket() client: Socket,
  ) {
    client.to(data.orderId).emit('webrtc:answer', data.answer);
  }

  @SubscribeMessage('webrtc:ice')
  handleIce(
    @MessageBody() data: { orderId: string; candidate: any },
    @ConnectedSocket() client: Socket,
  ) {
    client.to(data.orderId).emit('webrtc:ice', data.candidate);
  }
}
