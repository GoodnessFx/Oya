import { Skill } from './skillTypes';
import { imapService } from '../services/email/imap';
import { ai } from '../services/ai';

const skill: Skill = {
  name: 'email.summary',
  async run(input: { limit?: number }) {
    const items = await imapService.listUnread(input?.limit || 5);
    const prompt = `Summarize these emails in 6 bullet points with subjects and key actions:\n\n` + items.map((i, idx) => `#${idx + 1} ${i.subject}\n${i.text.slice(0, 4000)}`).join('\n\n');
    const res = await ai.generateResponse([{ role: 'user', content: prompt }]);
    return { ok: true, summary: res.content };
  },
};

export default skill;
