import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import axios from 'axios';
import { env } from '../../config/env';
import { ai } from '../../services/ai';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  const ts = req.headers['x-slack-request-timestamp'] as string;
  const sig = req.headers['x-slack-signature'] as string;
  const raw = (req as any).rawBody as string;
  const base = `v0:${ts}:${raw}`;
  const hmac = crypto.createHmac('sha256', env.SLACK_SIGNING_SECRET || '').update(base).digest('hex');
  const expected = `v0=${hmac}`;
  if (expected !== sig) return res.sendStatus(401);
  const body = req.body;
  if (body?.type === 'url_verification') return res.status(200).send(body.challenge);
  res.sendStatus(200);
  const event = body?.event;
  if (!event || event.subtype === 'bot_message') return;
  const text = event.text || '';
  if (!text) return;
  const channel = event.channel;
  const thread = event.thread_ts || event.ts;
  const response = await ai.generateResponse([{ role: 'user', content: text }]);
  await axios.post('https://slack.com/api/chat.postMessage', {
    channel,
    text: response.content,
    thread_ts: thread,
  }, {
    headers: { Authorization: `Bearer ${env.SLACK_BOT_TOKEN}` },
  });
});

export const slackEventsRouter = router;
