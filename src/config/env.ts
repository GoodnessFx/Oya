import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('3000'),
  APP_URL: z.string().url(),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'http', 'verbose', 'debug', 'silly']).default('info'),
  
  WHATSAPP_PHONE_ID: z.string(),
  WHATSAPP_TOKEN: z.string(),
  WHATSAPP_WEBHOOK_VERIFY_TOKEN: z.string(),
  WHATSAPP_API_VERSION: z.string().default('v19.0'),
  WHATSAPP_APP_SECRET: z.string(), 
  
  ANTHROPIC_API_KEY: z.string(),
  AI_PROVIDER: z.enum(['claude', 'gpt', 'ollama']).default('claude'),
  
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url(),
  
  STRIPE_SECRET_KEY: z.string(),
  STRIPE_WEBHOOK_SECRET: z.string(),
  
  SENTRY_DSN: z.string().optional(),
  AXIOM_TOKEN: z.string().optional(),
  LOCAL_MODE_ENABLED: z.string().transform(v => v === 'true').default('false'),
  ALLOWED_COMMANDS: z.string().optional(),
  SKILLS_DIR: z.string().default('skills'),
  SCREENSHOT_DIR: z.string().optional(),
  TELEGRAM_BOT_TOKEN: z.string().optional(),
  TELEGRAM_WEBHOOK_SECRET: z.string().optional(),
  SLACK_BOT_TOKEN: z.string().optional(),
  SLACK_SIGNING_SECRET: z.string().optional(),
  IMAP_HOST: z.string().optional(),
  IMAP_PORT: z.string().optional(),
  IMAP_USER: z.string().optional(),
  IMAP_PASS: z.string().optional(),
  IMAP_TLS: z.string().optional(),
  
  JWT_SECRET: z.string().min(32),
  ENCRYPTION_KEY: z.string().length(64).or(z.string().length(32)), // 32 bytes hex = 64 chars, or raw 32 chars if ascii? prompt said 32 byte hex string usually.
});

const _env = envSchema.safeParse(process.env);

if (!_env.success) {
  // Structured logging for invalid env
  const details = JSON.stringify(_env.error.format(), null, 2);
  throw new Error(`Invalid environment variables: ${details}`);
}

export const env = _env.data;
