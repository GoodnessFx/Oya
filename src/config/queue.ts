import { Queue } from 'bullmq';
import { redis } from './redis';

export const messageQueue = new Queue('whatsapp-messages', {
  connection: redis,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 1000,
    },
    removeOnComplete: 100, // Keep last 100 completed jobs
    removeOnFail: 500,    // Keep last 500 failed jobs
  },
});

export const mediaQueue = new Queue('whatsapp-media', {
  connection: redis,
});

export const cleanupQueue = new Queue('app-cleanup', {
  connection: redis,
});

export const deadLetterQueue = new Queue('dead-letter', {
  connection: redis,
});
