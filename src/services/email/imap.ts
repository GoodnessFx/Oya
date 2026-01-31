import { env } from '../../config/env';
import { ImapFlow } from 'imapflow';

export const imapService = {
  async listUnread(limit = 10): Promise<{ subject: string; text: string }[]> {
    const client = new ImapFlow({
      host: env.IMAP_HOST!,
      port: Number(env.IMAP_PORT || 993),
      secure: env.IMAP_TLS === 'true',
      auth: { user: env.IMAP_USER!, pass: env.IMAP_PASS! },
    });
    await client.connect();
    const locked = await client.getMailboxLock('INBOX');
    try {
      const res: { subject: string; text: string }[] = [];
      for await (const msg of client.fetch({ seen: false }, { envelope: true, source: true })) {
        const subject = msg.envelope?.subject || '';
        const source = msg.source?.toString() || '';
        const text = source.replace(/\\r\\n/g, '\n');
        res.push({ subject, text });
        if (res.length >= limit) break;
      }
      return res;
    } finally {
      locked.release();
      await client.logout();
    }
  },
};
