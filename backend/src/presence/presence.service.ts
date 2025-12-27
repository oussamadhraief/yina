import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class PresenceService {
  private redisClient: Redis;
  private readonly ONLINE_USERS_KEY = 'online_users';
  private readonly USER_SOCKET_PREFIX = 'user_sockets:';

  constructor(private configService: ConfigService) {
    this.redisClient = new Redis({
      host: this.configService.get('REDIS_HOST'),
      port: this.configService.get('REDIS_PORT'),
      password: this.configService.get('REDIS_PASSWORD') || undefined,
    });
  }

  async setUserOnline(userId: string, socketId: string): Promise<void> {
    await this.redisClient.sadd(this.ONLINE_USERS_KEY, userId);
    await this.redisClient.sadd(`${this.USER_SOCKET_PREFIX}${userId}`, socketId);
  }

  async setUserOffline(userId: string, socketId: string): Promise<void> {
    await this.redisClient.srem(`${this.USER_SOCKET_PREFIX}${userId}`, socketId);
    
    const socketsCount = await this.redisClient.scard(`${this.USER_SOCKET_PREFIX}${userId}`);
    if (socketsCount === 0) {
      await this.redisClient.srem(this.ONLINE_USERS_KEY, userId);
      await this.redisClient.del(`${this.USER_SOCKET_PREFIX}${userId}`);
    }
  }

  async isUserOnline(userId: string): Promise<boolean> {
    const result = await this.redisClient.sismember(this.ONLINE_USERS_KEY, userId);
    return result === 1;
  }

  async getOnlineUsers(): Promise<string[]> {
    return this.redisClient.smembers(this.ONLINE_USERS_KEY);
  }

  async getUserSockets(userId: string): Promise<string[]> {
    return this.redisClient.smembers(`${this.USER_SOCKET_PREFIX}${userId}`);
  }

  async getOnlineStatus(userIds: string[]): Promise<Record<string, boolean>> {
    const pipeline = this.redisClient.pipeline();
    userIds.forEach(userId => {
      pipeline.sismember(this.ONLINE_USERS_KEY, userId);
    });
    
    const results = await pipeline.exec();
    const status: Record<string, boolean> = {};
    
    userIds.forEach((userId, index) => {
      status[userId] = results[index][1] === 1;
    });
    
    return status;
  }
}
