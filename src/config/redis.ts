import Redis from 'ioredis';
import { env } from './env';
import { logger } from '../utils/logger';
import { MockRedis } from '../utils/simulation';

let client: Redis | any;

if (env.SIMULATION) {
  client = new MockRedis();
} else {
  client = new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: null, // Required for BullMQ
    enableReadyCheck: false,
  });

  client.on('error', (err: any) => {
    logger.error('Redis Client Error', err);
  });

  client.on('connect', () => {
    logger.info('Redis Client Connected');
  });
}

export const redis = client;
