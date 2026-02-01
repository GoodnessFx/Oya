import { Worker, Job } from 'bullmq';
import { redis } from '../config/redis';
import { mediaService } from '../services/mediaService';
import { whatsappService } from '../services/whatsapp';
import { ai } from '../services/ai';
import { conversationService } from '../services/conversationService';
import { userService } from '../services/userService';
import { logger } from '../utils/logger';
import { metrics } from '../utils/metrics';
import { CLAUDE_CONFIG } from '../config/constants';
import { env } from '../config/env';

interface MediaJobData {
  phoneNumber: string;
  whatsappName: string;
  messageId: string;
  type: 'image' | 'audio' | 'video' | 'document';
  media: { id: string; mime_type: string };
  timestamp: string;
  phoneNumberId?: string;
}

let mediaWorker;

if (env.SIMULATION) {
  logger.info('MediaProcessor Worker disabled in Simulation mode');
} else {
  mediaWorker = new Worker<MediaJobData>(
    'whatsapp-media',
    async (job: Job<MediaJobData>) => {
      const { phoneNumber, whatsappName, type, media } = job.data;
      try {
        const user = await userService.getOrCreateUser(phoneNumber, whatsappName);
        const conversation = await conversationService.getActiveConversation(user.id);
  
        // Save a system message indicating receipt of media
        await conversationService.addMessage(conversation.id, user.id, 'system', `Received ${type} message`, 0);
  
        if (type === 'image') {
          const { buffer, mime } = await mediaService.fetchMedia(media.id);
          const result = await ai.generateVisionResponse(
            'Describe the image succinctly and provide helpful insights.',
            { mime_type: mime, data: buffer },
            CLAUDE_CONFIG.systemPrompt
          );
          await conversationService.addMessage(conversation.id, user.id, 'assistant', result.content, result.inputTokens + result.outputTokens);
          await whatsappService.sendText(phoneNumber, result.content);
        } else {
          await whatsappService.sendText(phoneNumber, `Received your ${type}. This type is queued for processing and will be handled shortly.`);
        }
  
        metrics.jobsProcessed.inc({ queue: 'media', status: 'success' });
      } catch (error: any) {
        logger.error('Media processing failed', error);
        metrics.jobsProcessed.inc({ queue: 'media', status: 'failed' });
        throw error;
      }
    },
    { connection: redis, concurrency: 3 }
  );
  
  mediaWorker.on('failed', (job, err) => {
    logger.error(`Media job ${job?.id} failed: ${err.message}`);
  });
}

export const mediaProcessor = mediaWorker;
