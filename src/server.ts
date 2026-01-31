import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { webhookRouter } from './api/routes/webhook';
import { stripeWebhookRouter } from './api/routes/stripeWebhook';
import { errorHandler } from './api/middleware/errorHandler';
import { verifyMetaSignature } from './api/middleware/verifySignature';
import { getMetrics, getContentType } from './utils/metrics';
import { logger } from './utils/logger';
import { adminRouter } from './api/routes/admin';
import { telegramRouter } from './api/routes/telegram';
import { slackEventsRouter } from './api/routes/slackEvents';

const app = express();

// Security & Optimization
app.use(helmet());
app.use(cors());
app.use(compression());

// Logging Middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  logger.http(`${req.method} ${req.url}`);
  next();
});

// Routes that need raw body (Stripe)
app.use('/stripe-webhook', stripeWebhookRouter);

// Parsers (for other routes)
app.use((req: Request, res: Response, next: NextFunction) => {
  let data = '';
  req.on('data', (chunk: any) => {
    data += chunk;
  });
  req.on('end', () => {
    (req as any).rawBody = data;
    try {
      req.body = data ? JSON.parse(data) : {};
    } catch {
      req.body = {};
    }
    next();
  });
});
app.use(express.urlencoded({ extended: true }));

app.use('/webhook', verifyMetaSignature, webhookRouter);
app.use('/admin', adminRouter);
app.use('/telegram-webhook', telegramRouter);
app.use('/slack/events', slackEventsRouter);

// Metrics Endpoint
app.get('/metrics', async (req: Request, res: Response) => {
  try {
    res.set('Content-Type', getContentType());
    res.end(await getMetrics());
  } catch (ex) {
    res.status(500).end(ex);
  }
});

// Health Check
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error Handler
app.use(errorHandler);

export { app };
