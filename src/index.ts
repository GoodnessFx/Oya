import { app } from './server';
import { env } from './config/env';
import { logger } from './utils/logger';
import { db } from './config/database';
import { redis } from './config/redis';
import './workers/messageProcessor'; // Start worker
import './workers/mediaProcessor';
import './workers/dailySummary';
import { initSentry } from './utils/sentry';
import { cleanupQueue } from './config/queue';

const startServer = async () => {
  try {
    initSentry();
    // Check connections
    await db.query('SELECT 1');
    logger.info('Database connected');
    
    // Redis is already connected via event listeners in config/redis

    app.listen(env.PORT, () => {
      logger.info(`Server running on port ${env.PORT} in ${env.NODE_ENV} mode`);
    });

    await cleanupQueue.add(
      'daily-summary',
      { date: new Date().toISOString() },
      { repeat: { cron: '0 6 * * *', tz: 'Africa/Lagos' }, removeOnComplete: true }
    );

  } catch (error) {
    logger.error('Failed to start server', error);
    process.exit(1);
  }
};

startServer();

// Graceful Shutdown
const shutdown = async () => {
  logger.info('Shutting down...');
  // Close workers, db pool, redis...
  process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
