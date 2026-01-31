import * as Sentry from '@sentry/node';
import '@sentry/profiling-node';
import { env } from '../config/env';

export const initSentry = () => {
  if (!env.SENTRY_DSN) return;
  Sentry.init({
    dsn: env.SENTRY_DSN,
    environment: env.NODE_ENV,
    tracesSampleRate: 0.1,
    profilesSampleRate: 0.1,
  });
};

export const captureException = (err: any) => {
  if (!env.SENTRY_DSN) return;
  Sentry.captureException(err);
};
