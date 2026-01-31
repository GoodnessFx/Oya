import { Worker, Job } from 'bullmq';
import { redis } from '../config/redis'; // Connection for worker
import { userService } from '../services/userService';
import { conversationService } from '../services/conversationService';
import { ai } from '../services/ai';
import { whatsappService } from '../services/whatsapp';
import { logger } from '../utils/logger';
import { metrics } from '../utils/metrics';
import { AppError } from '../utils/AppError';
import { CLAUDE_CONFIG } from '../config/constants';
import { deadLetterQueue } from '../config/queue';
import { db } from '../config/database';
import { sanitizeText } from '../utils/sanitize';
import { chunkText } from '../utils/textChunk';
import { runSkill } from '../skills/loader';

interface MessageJobData {
  phoneNumber: string;
  whatsappName: string;
  messageId: string;
  text: string;
  timestamp: string;
  phoneNumberId?: string;
}

const worker = new Worker<MessageJobData>(
  'whatsapp-messages',
  async (job: Job<MessageJobData>) => {
    const { phoneNumber, whatsappName, messageId, text, phoneNumberId } = job.data;
    const cleanText = sanitizeText(text);
    const startTime = Date.now();

    try {
      logger.info(`Processing message ${messageId} from ${phoneNumber}`);

      // 1. Deduplication check (if not already handled by webhook, but good to double check)
      const processedKey = `processed:${messageId}`;
      const isProcessed = await redis.get(processedKey);
      if (isProcessed) {
        logger.info(`Message ${messageId} already processed`);
        return;
      }
      await redis.set(processedKey, '1', 'EX', 60 * 60 * 24); // 24h TTL

      // 2. Load User
      const user = await userService.getOrCreateUser(phoneNumber, whatsappName);

      // 3. Check Limits
      if (!user.is_active) {
          // Silent ignore or notify user? Let's notify once
          return; 
      }
      
      const canProceed = await userService.checkLimit(user);
      if (!canProceed) {
        await whatsappService.sendText(phoneNumber, "You've reached your message limit for this month. Please upgrade to continue.");
        return;
      }

      // 3b. Business prompt & hours
      let systemPrompt = CLAUDE_CONFIG.systemPrompt;
      if (phoneNumberId) {
        try {
          const res = await db.query('SELECT system_prompt, business_hours, timezone FROM businesses WHERE phone_number_id = $1', [phoneNumberId]);
          if (res.rows[0]?.system_prompt) {
            systemPrompt = res.rows[0].system_prompt;
          }
          // Business hours awareness can be implemented here (send auto response if off-hours)
        } catch {}
      }

      // 4. Load Conversation & Context
      const conversation = await conversationService.getActiveConversation(user.id);
      
      // Command: /skill <name> <json>
      if (cleanText.startsWith('/skill ')) {
        const rest = cleanText.slice(7).trim();
        const spaceIdx = rest.indexOf(' ');
        const name = spaceIdx === -1 ? rest : rest.slice(0, spaceIdx);
        const payloadRaw = spaceIdx === -1 ? '{}' : rest.slice(spaceIdx + 1);
        let payload: any = {};
        try { payload = JSON.parse(payloadRaw); } catch {}
        try {
          const result = await runSkill(name, payload);
          await whatsappService.sendText(phoneNumber, typeof result === 'string' ? result : JSON.stringify(result));
        } catch (e: any) {
          await whatsappService.sendText(phoneNumber, `Skill error: ${e.message}`);
        }
        return;
      }

      // Save User Message
      await conversationService.addMessage(conversation.id, user.id, 'user', cleanText);

      // Get history for Claude
      const history = await conversationService.getContext(conversation.id, CLAUDE_CONFIG.maxContextMessages);
      const claudeMessages = history.map(m => ({
        role: m.role as 'user' | 'assistant',
        content: m.content
      }));

      // 5. Generate Response
      // Mark as typing (optional, skipped for now to save API calls)
      
      const response = await ai.generateResponse(claudeMessages, systemPrompt);

      // 6. Save Assistant Message
      await conversationService.addMessage(
        conversation.id, 
        user.id, 
        'assistant', 
        response.content, 
        response.inputTokens + response.outputTokens
      );

      // 7. Increment Usage
      await userService.incrementUsage(user.id);
      // 7b. Usage analytics with cost
      const inputCost = response.inputTokens * CLAUDE_CONFIG.costPerInputToken;
      const outputCost = response.outputTokens * CLAUDE_CONFIG.costPerOutputToken;
      const totalCost = inputCost + outputCost;
      await db.query(
        `INSERT INTO usage_analytics (user_id, event_type, tokens_used, cost_usd, metadata)
         VALUES ($1, $2, $3, $4, $5)`,
        [user.id, 'message', response.inputTokens + response.outputTokens, totalCost, JSON.stringify({ messageId })]
      );

      // 8. Send Response
      const parts = chunkText(response.content);
      for (const p of parts) {
        await whatsappService.sendText(phoneNumber, p);
      }

      // Metrics
      metrics.jobsProcessed.inc({ queue: 'messages', status: 'success' });
      logger.info(`Successfully processed message ${messageId} in ${Date.now() - startTime}ms`);

    } catch (error: any) {
      logger.error(`Failed to process message ${messageId}`, error);
      metrics.jobsProcessed.inc({ queue: 'messages', status: 'failed' });
      throw error; // Let BullMQ handle retry
    }
  },
  { connection: redis, concurrency: 5 }
);

worker.on('failed', (job, err) => {
  logger.error(`Job ${job?.id} failed with error ${err.message}`);
  if (job && job.attemptsMade >= (job.opts.attempts || 0)) {
    deadLetterQueue.add('failed-message', job.data);
  }
});

export const messageWorker = worker;
