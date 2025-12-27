import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { WsJwtGuard } from '../auth/guards/ws-jwt.guard';
import { CallsService } from './calls.service';
import { RoomsService } from '../rooms/rooms.service';

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
  },
  namespace: '/calls',
})
@UseGuards(WsJwtGuard)
export class CallsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(
    private callsService: CallsService,
    private roomsService: RoomsService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const user = client['user'];
      if (!user) {
        client.disconnect();
        return;
      }

      const rooms = await this.roomsService.findUserRooms(user.id);
      rooms.forEach(room => {
        client.join(room.id);
      });

      console.log(`User ${user.email} connected to calls`);
    } catch (error) {
      console.error('Connection error:', error);
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    const user = client['user'];
    if (user) {
      console.log(`User ${user.email} disconnected from calls`);
    }
  }

  @SubscribeMessage('call:start')
  async handleStartCall(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string; calleeId: string },
  ) {
    try {
      const user = client['user'];
      
      await this.roomsService.validateUserAccess(user.id, data.roomId);

      const callSession = await this.callsService.initiateCall({
        roomId: data.roomId,
        callerId: user.id,
        calleeId: data.calleeId,
      });

      client.to(data.roomId).emit('call:incoming', {
        callSessionId: callSession.id,
        roomId: data.roomId,
        callerId: user.id,
        caller: {
          id: user.id,
          username: user.username,
          email: user.email,
          avatar: user.avatar,
        },
      });

      return { success: true, callSessionId: callSession.id };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('call:answer')
  async handleAnswerCall(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { callSessionId: string; roomId: string },
  ) {
    try {
      const user = client['user'];
      
      await this.callsService.answerCall(data.callSessionId, user.id);

      client.to(data.roomId).emit('call:answered', {
        callSessionId: data.callSessionId,
        userId: user.id,
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('call:reject')
  async handleRejectCall(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { callSessionId: string; roomId: string },
  ) {
    try {
      const user = client['user'];
      
      await this.callsService.rejectCall(data.callSessionId, user.id);

      client.to(data.roomId).emit('call:rejected', {
        callSessionId: data.callSessionId,
        userId: user.id,
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('call:offer')
  async handleOffer(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string; offer: RTCSessionDescriptionInit },
  ) {
    client.to(data.roomId).emit('call:offer', {
      offer: data.offer,
      senderId: client['user'].id,
    });
  }

  @SubscribeMessage('call:answer-sdp')
  async handleAnswerSdp(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string; answer: RTCSessionDescriptionInit },
  ) {
    client.to(data.roomId).emit('call:answer-sdp', {
      answer: data.answer,
      senderId: client['user'].id,
    });
  }

  @SubscribeMessage('call:ice-candidate')
  async handleIceCandidate(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string; candidate: RTCIceCandidateInit },
  ) {
    client.to(data.roomId).emit('call:ice-candidate', {
      candidate: data.candidate,
      senderId: client['user'].id,
    });
  }

  @SubscribeMessage('call:end')
  async handleEndCall(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { callSessionId: string; roomId: string },
  ) {
    try {
      const user = client['user'];
      
      await this.callsService.endCall(data.callSessionId, user.id);

      this.server.to(data.roomId).emit('call:ended', {
        callSessionId: data.callSessionId,
        endedBy: user.id,
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}
