import { Router, Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { db } from '../../config/database';
import { messageQueue, mediaQueue, cleanupQueue, deadLetterQueue } from '../../config/queue';

const router = Router();

const auth = (req: Request, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ message: 'Unauthorized' });
  const token = header.replace('Bearer ', '');
  try {
    jwt.verify(token, env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Unauthorized' });
  }
};

router.get('/users', auth, async (req: Request, res: Response) => {
  const result = await db.query('SELECT id, phone_number, subscription_tier, messages_used, messages_limit, is_active FROM users ORDER BY created_at DESC LIMIT 100');
  res.json(result.rows);
});

router.get('/queues', auth, async (req: Request, res: Response) => {
  const stats = {
    messages: await messageQueue.getWaitingCount(),
    media: await mediaQueue.getWaitingCount(),
    cleanup: await cleanupQueue.getWaitingCount(),
    dead_letter: await deadLetterQueue.getWaitingCount(),
  };
  res.json(stats);
});

export const adminRouter = router;
