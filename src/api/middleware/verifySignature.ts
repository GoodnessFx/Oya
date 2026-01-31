import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { env } from '../../config/env';
import { logger } from '../../utils/logger';
import { AppError } from '../../utils/AppError';

export const verifyMetaSignature = (req: Request, res: Response, next: NextFunction) => {
  try {
    const signature = req.header('X-Hub-Signature-256') || '';
    const body = (req as any).rawBody || JSON.stringify(req.body);

    const expected = 'sha256=' + crypto.createHmac('sha256', env.WHATSAPP_APP_SECRET).update(body).digest('hex');
    if (!signature || !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
      logger.warn('Invalid Meta signature');
      throw new AppError('Invalid signature', 401);
    }
    next();
  } catch (err) {
    next(err);
  }
};
