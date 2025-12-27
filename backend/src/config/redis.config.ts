import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

export const getRedisConfig = (configService: ConfigService) => ({
  host: configService.get('REDIS_HOST'),
  port: configService.get('REDIS_PORT'),
  password: configService.get('REDIS_PASSWORD') || undefined,
});

export const createRedisClient = (configService: ConfigService): Redis => {
  return new Redis(getRedisConfig(configService));
};
