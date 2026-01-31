import { redis } from '../config/redis';

interface RateLimitOptions {
  windowMs: number;
  max: number;
  key: string;
}

export const slidingWindowLimit = async ({ windowMs, max, key }: RateLimitOptions) => {
  const now = Date.now();
  const windowStart = now - windowMs;
  const zsetKey = `ratelimit:${key}`;

  await redis.zremrangebyscore(zsetKey, 0, windowStart);
  await redis.zadd(zsetKey, now, `${now}`);
  const count = await redis.zcard(zsetKey);
  await redis.pexpire(zsetKey, windowMs);

  return count <= max;
};
