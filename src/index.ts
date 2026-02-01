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
      { repeat: { pattern: '0 6 * * *' }, removeOnComplete: true }
    );

  } catch (error) {
    logger.error('Failed to start server dependencies', error);
    // For simulation purposes, we might want to keep the server running even if DB fails
    if (env.NODE_ENV === 'development') {
        logger.warn('Starting server in partial mode (DB/Redis might be offline)');
        app.listen(env.PORT, () => {
            logger.info(`Server running on port ${env.PORT} in ${env.NODE_ENV} mode (Simulation)`);
        });
    } else {
        process.exit(1);
    }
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
