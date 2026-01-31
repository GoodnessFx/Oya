import { Skill } from './skillTypes';
import { env } from '../config/env';
import path from 'path';
import fs from 'fs';
import os from 'os';

// Lazy import to avoid requiring during compile
const getPuppeteer = async () => {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  return require('puppeteer');
};

const skill: Skill = {
  name: 'browser.screenshot',
  async run(input: { url: string; width?: number; height?: number }) {
    if (!env.LOCAL_MODE_ENABLED) throw new Error('Local mode disabled');
    if (!input?.url) throw new Error('Missing url');
    const puppeteer = await getPuppeteer();
    const browser = await puppeteer.launch({ headless: true });
    try {
      const page = await browser.newPage();
      await page.setViewport({ width: input.width || 1280, height: input.height || 800 });
      await page.goto(input.url, { waitUntil: 'networkidle2' });
      const dir = env.SCREENSHOT_DIR || path.join(process.cwd(), 'screenshots');
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      const file = path.join(dir, `shot-${Date.now()}.png`);
      await page.screenshot({ path: file });
      return { ok: true, path: file };
    } finally {
      await browser.close();
    }
  },
};

export default skill;
