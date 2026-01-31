import { Skill } from './skillTypes';
import { execService } from '../local/execService';

const skill: Skill = {
  name: 'browser.open',
  async run(input: { url: string }) {
    if (!input?.url) throw new Error('Missing url');
    const res = await execService.openUrl(input.url);
    return { ok: true, stdout: res.stdout };
  },
};

export default skill;
