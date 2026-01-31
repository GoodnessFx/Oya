import { Skill } from './skillTypes';
import { leadService } from '../services/leadService';

const skill: Skill = {
  name: 'lead.capture',
  async run(input: { name: string; phone: string; intent?: string; notes?: string; business_id?: string }) {
    if (!input?.name || !input?.phone) throw new Error('Missing name or phone');
    const id = await leadService.create(input);
    return { ok: true, id };
  },
};

export default skill;
