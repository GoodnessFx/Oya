import { env } from '../config/env';
import { runSandboxedCommand } from './sandbox';

export const execService = {
  async run(command: string, args: string[] = []) {
    if (!env.LOCAL_MODE_ENABLED) {
      throw new Error('Local mode disabled');
    }
    return runSandboxedCommand(command, args);
  },
  async openUrl(url: string) {
    if (!env.LOCAL_MODE_ENABLED) {
      throw new Error('Local mode disabled');
    }
    const isWin = process.platform === 'win32';
    const cmd = isWin ? 'start' : 'open';
    return runSandboxedCommand(cmd, [url]);
  }
};
