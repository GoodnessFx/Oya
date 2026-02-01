import { Queue } from 'bullmq';
import { redis } from './redis';
import { env } from './env';
import { logger } from '../utils/logger';

let messageQueueExport;
let mediaQueueExport;
let cleanupQueueExport;
let deadLetterQueueExport;

if (env.SIMULATION) {
  class MockQueue {
    name: string;
    handler: Function | null = null;

    constructor(name: string) {
      this.name = name;
      logger.info(`Initialized MockQueue: ${name}`);
    }
    async add(name: string, data: any, opts?: any) {
      logger.info(`[MockQueue ${this.name}] Added job: ${name}`, data);
      if (this.handler) {
        // Run handler asynchronously
        const handler = this.handler;
        setTimeout(() => {
          handler({ data, name, id: 'mock-job-id' }).catch((err: any) => 
            logger.error(`MockQueue handler error: ${err.message}`, err)
          );
        }, 100);
      }
      return { id: 'mock-job-id' };
    }
    
    process(handler: Function) {
      this.handler = handler;
    }
  }

  messageQueueExport = new MockQueue('whatsapp-messages');
  mediaQueueExport = new MockQueue('whatsapp-media');
  cleanupQueueExport = new MockQueue('app-cleanup');
  deadLetterQueueExport = new MockQueue('dead-letter');
} else {
  messageQueueExport = new Queue('whatsapp-messages', {
    connection: redis,
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 1000,
      },
      removeOnComplete: 100,
      removeOnFail: 500,
    },
  });

  mediaQueueExport = new Queue('whatsapp-media', {
    connection: redis,
  });

  cleanupQueueExport = new Queue('app-cleanup', {
    connection: redis,
  });

  deadLetterQueueExport = new Queue('dead-letter', {
    connection: redis,
  });
}

export const messageQueue = messageQueueExport as any; // Cast to any to avoid type mismatch with real Queue
export const mediaQueue = mediaQueueExport as any;
export const cleanupQueue = cleanupQueueExport as any;
export const deadLetterQueue = deadLetterQueueExport as any;
