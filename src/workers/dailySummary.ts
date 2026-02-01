import { Worker, Job } from 'bullmq';
import { redis } from '../config/redis';
import { db } from '../config/database';
import { whatsappService } from '../services/whatsapp';
import { env } from '../config/env';
import { logger } from '../utils/logger';

interface SummaryJobData {
  date: string;
}

let worker;

if (env.SIMULATION) {
    logger.info('DailySummary Worker disabled in Simulation mode');
} else {
    worker = new Worker<SummaryJobData>(
      'app-cleanup',
      async (job: Job<SummaryJobData>) => {
        const date = job.data.date;
        const bizRes = await db.query('SELECT phone_number_id, founder_phone FROM businesses WHERE summary_enabled = true AND founder_phone IS NOT NULL');
        for (const b of bizRes.rows) {
          const sinceRes = await db.query(
            `SELECT COUNT(*) AS messages
             FROM messages
             WHERE created_at >= NOW() - INTERVAL '24 HOURS'`
          );
          const usageRes = await db.query(
            `SELECT COALESCE(SUM(cost_usd),0) AS cost, COALESCE(SUM(tokens_used),0) AS tokens
             FROM usage_analytics
             WHERE created_at >= NOW() - INTERVAL '24 HOURS'`
          );
          const text = `Daily summary:\nMessages: ${sinceRes.rows[0].messages}\nTokens: ${usageRes.rows[0].tokens}\nCost: $${Number(usageRes.rows[0].cost).toFixed(4)}`;
          await whatsappService.sendText(b.founder_phone, text);
        }
      },
      { connection: redis, concurrency: 1 }
    );
}

export const dailySummaryWorker = worker;
