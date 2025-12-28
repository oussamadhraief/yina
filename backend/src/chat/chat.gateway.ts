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
import { ChatService } from './chat.service';
import { PresenceService } from '../presence/presence.service';
import { RoomsService } from '../rooms/rooms.service';

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
  },
  namespace: '/chat',
})
@UseGuards(WsJwtGuard)
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(
    private chatService: ChatService,
    private presenceService: PresenceService,
    private roomsService: RoomsService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const user = client['user'];
      if (!user) {
        client.disconnect();
        return;
      }

      await this.presenceService.setUserOnline(user.id, client.id);
      
      const rooms = await this.roomsService.findUserRooms(user.id);
      rooms.forEach(room => {
        client.join(room.id);
      });

      this.server.emit('user:online', {
        userId: user.id,
        timestamp: new Date(),
      });

      console.log(`User ${user.email} connected to chat`);
    } catch (error) {
      console.error('Connection error:', error);
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    try {
      const user = client['user'];
      if (!user) return;

      await this.presenceService.setUserOffline(user.id, client.id);
      
      const isStillOnline = await this.presenceService.isUserOnline(user.id);
      if (!isStillOnline) {
        this.server.emit('user:offline', {
          userId: user.id,
          timestamp: new Date(),
        });
      }

      console.log(`User ${user.email} disconnected from chat`);
    } catch (error) {
      console.error('Disconnect error:', error);
    }
  }

  @SubscribeMessage('message:send')
  async handleMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string; content: string },
  ) {
    try {
      const user = client['user'];
      
      await this.roomsService.validateUserAccess(user.id, data.roomId);
      
      const message = await this.chatService.createMessage({
        roomId: data.roomId,
        senderId: user.id,
        content: data.content,
      });

      const messageData = {
        id: message.id,
        roomId: message.roomId,
        senderId: message.senderId,
        content: message.content,
        createdAt: message.createdAt,
        sender: {
          id: user.id,
          username: user.username,
          email: user.email,
        },
      };

      // Emit to everyone in the room (including sender)
      this.server.to(data.roomId).emit('message:receive', messageData);
      
      // Also emit directly to sender to ensure they get it
      client.emit('message:receive', messageData);

      return { success: true, message: messageData };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('message:typing')
  async handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string; isTyping: boolean },
  ) {
    const user = client['user'];
    client.to(data.roomId).emit('message:typing', {
      roomId: data.roomId,
      userId: user.id,
      isTyping: data.isTyping,
    });
  }

  @SubscribeMessage('room:join')
  async handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string },
  ) {
    try {
      const user = client['user'];
      await this.roomsService.validateUserAccess(user.id, data.roomId);
      
      client.join(data.roomId);
      
      const messages = await this.chatService.getRoomMessages(data.roomId, 50);
      
      return { success: true, messages };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}
