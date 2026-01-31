import { promises as fs } from 'fs';
import path from 'path';
import { env } from '../config/env';
import { Skill } from './skillTypes';

const loaded: Record<string, Skill> = {};

export const loadSkills = async (): Promise<Record<string, Skill>> => {
  if (Object.keys(loaded).length) return loaded;
  const skillsDir = path.isAbsolute(env.SKILLS_DIR) ? env.SKILLS_DIR : path.join(process.cwd(), env.SKILLS_DIR);
  try {
    const entries = await fs.readdir(skillsDir);
    for (const file of entries) {
      if (!file.endsWith('.js') && !file.endsWith('.ts')) continue;
      const modPath = path.join(skillsDir, file);
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const mod = require(modPath);
      const skill: Skill = mod.default || mod.skill;
      if (skill && skill.name) {
        loaded[skill.name] = skill;
      }
    }
  } catch {
    // no skills dir or not accessible
  }
  return loaded;
};

export const runSkill = async (name: string, input: any): Promise<any> => {
  const skills = await loadSkills();
  const s = skills[name];
  if (!s) throw new Error(`Skill not found: ${name}`);
  return s.run(input);
};
