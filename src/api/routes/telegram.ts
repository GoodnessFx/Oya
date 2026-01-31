import { Router, Request, Response } from 'express';
import axios from 'axios';
import { env } from '../../config/env';
import { ai } from '../../services/ai';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  const secret = req.headers['x-telegram-bot-secret-token'] as string | undefined;
  if (env.TELEGRAM_WEBHOOK_SECRET && secret !== env.TELEGRAM_WEBHOOK_SECRET) {
    return res.sendStatus(401);
  }
  res.sendStatus(200);
  const body = req.body;
  const msg = body?.message;
  const chatId = msg?.chat?.id;
  const text = msg?.text;
  if (!chatId || !text) return;
  const response = await ai.generateResponse([{ role: 'user', content: text }]);
  await axios.post(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    chat_id: chatId,
    text: response.content,
    reply_to_message_id: msg?.message_id,
  });
});

export const telegramRouter = router;
