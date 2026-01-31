import { spawn } from 'child_process';
import { env } from '../config/env';

export const runSandboxedCommand = (command: string, args: string[] = [], timeoutMs = 10000): Promise<{ code: number; stdout: string; stderr: string }> => {
  const allowed = (env.ALLOWED_COMMANDS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (allowed.length && !allowed.includes(command)) {
    throw new Error('Command not allowed');
  }
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { shell: true, windowsHide: true });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      try { child.kill(); } catch {}
      reject(new Error('Command timeout'));
    }, timeoutMs);
    child.stdout.on('data', (d) => { stdout += d.toString(); });
    child.stderr.on('data', (d) => { stderr += d.toString(); });
    child.on('error', reject);
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ code: code ?? -1, stdout, stderr });
    });
  });
};
