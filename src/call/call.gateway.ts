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
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { CallService } from './call.service';
import { CallType } from './call.types';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: [
      'http://localhost:3000',
      'http://localhost:5173',
      'https://quickmi-production.up.railway.app',
      /\.railway\.app$/,
      /\.ngrok-free\.dev$/,
      /^https?:\/\/.*$/, // Allow all origins in development (remove in production)
    ],
    credentials: true,
    methods: ['GET', 'POST'],
  },
  transports: ['websocket', 'polling'], // Support both transports
  allowEIO3: true, // Support older clients
  pingTimeout: 60000,
  pingInterval: 25000,
})
export class CallGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(CallGateway.name);

  constructor(private callService: CallService) {}

  // ==========================
  // 🔌 CONNECTION DEBUGGING
  // ==========================

  handleConnection(client: Socket) {
    this.logger.log(
      `🟢 Socket connected → id=${client.id}, ip=${client.handshake.address}, transport=${client.conn.transport.name}`,
    );

    // Send connection confirmation
    client.emit('debug:connected', {
      socketId: client.id,
      time: new Date().toISOString(),
      transport: client.conn.transport.name,
    });
  }

  handleDisconnect(client: Socket) {
    this.logger.warn(`🔴 Socket disconnected → id=${client.id}`);
  }

  // ==========================
  // 📦 ROOM DEBUGGING
  // ==========================

  @SubscribeMessage('join-order')
  handleJoin(
    @MessageBody() orderId: string,
    @ConnectedSocket() client: Socket,
  ) {
    client.join(orderId);

    this.logger.log(`📦 Socket ${client.id} joined order room → ${orderId}`);

    client.emit('debug:joined', {
      orderId,
      socketId: client.id,
    });

    // Show room population
    const roomSize = this.server.sockets.adapter.rooms.get(orderId)?.size || 0;
    this.logger.log(`👥 Room ${orderId} members: ${roomSize}`);
  }

  // ==========================
  // 📞 CALL DEBUGGING
  // ==========================

  @SubscribeMessage('call:start')
  async startCall(
    @MessageBody()
    data: { orderId: string; callerId: string; type: CallType },
    @ConnectedSocket() client: Socket,
  ) {
    this.logger.log(
      `📞 Call start → order=${data.orderId}, caller=${data.callerId}, type=${data.type}`,
    );

    try {
      const call = await this.callService.startCall(
        data.orderId,
        data.callerId,
        data.type,
      );

      this.server.to(data.orderId).emit('call:incoming', call);
      this.logger.log(`✅ Call initiated: ${call.id}`);
    } catch (error) {
      this.logger.error(`❌ Failed to start call: ${error.message}`);
      client.emit('call:error', { message: 'Failed to start call' });
    }
  }

  @SubscribeMessage('call:accept')
  async acceptCall(
    @MessageBody() callId: string,
    @ConnectedSocket() client: Socket,
  ) {
    this.logger.log(`✅ Call accepted → callId=${callId}`);

    try {
      const call = await this.callService.acceptCall(callId);
      this.server.to(call.orderId).emit('call:accepted', call);
    } catch (error) {
      this.logger.error(`❌ Failed to accept call: ${error.message}`);
      client.emit('call:error', { message: 'Failed to accept call' });
    }
  }

  @SubscribeMessage('call:end')
  async endCall(
    @MessageBody() callId: string,
    @ConnectedSocket() client: Socket,
  ) {
    this.logger.warn(`❌ Call ended → callId=${callId}`);

    try {
      const call = await this.callService.endCall(callId);
      this.server.to(call.orderId).emit('call:ended', call);
    } catch (error) {
      this.logger.error(`❌ Failed to end call: ${error.message}`);
      client.emit('call:error', { message: 'Failed to end call' });
    }
  }

  // ==========================
  // 🔁 WEBRTC DEBUGGING
  // ==========================

  @SubscribeMessage('webrtc:offer')
  handleOffer(
    @MessageBody() data: { orderId: string; offer: any },
    @ConnectedSocket() client: Socket,
  ) {
    this.logger.debug(
      `🧊 WebRTC OFFER → from=${client.id}, order=${data.orderId}`,
    );

    client.to(data.orderId).emit('webrtc:offer', data.offer);
  }

  @SubscribeMessage('webrtc:answer')
  handleAnswer(
    @MessageBody() data: { orderId: string; answer: any },
    @ConnectedSocket() client: Socket,
  ) {
    this.logger.debug(
      `🧊 WebRTC ANSWER → from=${client.id}, order=${data.orderId}`,
    );

    client.to(data.orderId).emit('webrtc:answer', data.answer);
  }

  @SubscribeMessage('webrtc:ice')
  handleIce(
    @MessageBody() data: { orderId: string; candidate: any },
    @ConnectedSocket() client: Socket,
  ) {
    this.logger.debug(
      `🧊 ICE CANDIDATE → from=${client.id}, order=${data.orderId}`,
    );

    client.to(data.orderId).emit('webrtc:ice', data.candidate);
  }
}
