import { Router, Request, Response } from 'express';
import { env } from '../../config/env';
import { logger } from '../../utils/logger';
import { messageQueue, mediaQueue } from '../../config/queue';
import { WhatsAppWebhookPayload, WhatsAppMessage } from '../../types/whatsapp';
import { slidingWindowLimit } from '../../utils/rateLimit';

const router = Router();

// Verification Endpoint (GET)
router.get('/', (req: Request, res: Response) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode && token) {
    if (mode === 'subscribe' && token === env.WHATSAPP_WEBHOOK_VERIFY_TOKEN) {
      logger.info('Webhook verified');
      res.status(200).send(challenge);
    } else {
      res.sendStatus(403);
    }
  } else {
    res.sendStatus(400);
  }
});

// Event Listener Endpoint (POST)
router.post('/', async (req: Request, res: Response) => {
  // Respond immediately to Meta
  res.sendStatus(200);

  try {
    const body: WhatsAppWebhookPayload = req.body;

    if (body.object === 'whatsapp_business_account') {
      for (const entry of body.entry) {
        for (const change of entry.changes) {
          if (change.value.messages) {
            for (const message of change.value.messages) {
              const contact = change.value.contacts?.[0];
              const name = contact?.profile.name || 'Unknown';
              const phoneNumber = message.from;
              const phoneNumberId = change.value.metadata.phone_number_id;
              // Global rate limit: 1000 messages per minute
              const globalAllowed = await slidingWindowLimit({ windowMs: 60_000, max: 1000, key: 'global' });
              if (!globalAllowed) {
                logger.warn('Global rate limit exceeded');
                continue;
              }
              // Per user sliding window: free=10/min, pro=60/min, business=unlimited
              // Without user record yet, default to conservative free tier
              const userAllowed = await slidingWindowLimit({ windowMs: 60_000, max: 10, key: `user:${phoneNumber}` });
              if (!userAllowed) {
                logger.info(`Rate limit hit for ${phoneNumber}`);
                continue;
              }

              if (message.type === 'text') {
                 // Enqueue job
                 await messageQueue.add('process-message', {
                   phoneNumber,
                   whatsappName: name,
                   messageId: message.id,
                   text: message.text!.body,
                   timestamp: message.timestamp,
                   phoneNumberId
                 });
                 
                 logger.info(`Queued message ${message.id} from ${message.from}`);
              } else if (['image', 'audio', 'video', 'document'].includes(message.type)) {
                 await mediaQueue.add('process-media', {
                   phoneNumber,
                   whatsappName: name,
                   messageId: message.id,
                   type: message.type,
                   media: (message as any)[message.type],
                   timestamp: message.timestamp,
                   phoneNumberId
                 });
                 logger.info(`Queued media ${message.type} ${message.id} from ${message.from}`);
              }
            }
          }
        }
      }
    }
  } catch (error) {
    logger.error('Error processing webhook', error);
  }
});

export const webhookRouter = router;
