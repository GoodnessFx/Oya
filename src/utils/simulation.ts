import { logger } from './logger';

export class MockRedis {
  private data: Map<string, string> = new Map();

  constructor() {
    logger.info('Initialized MockRedis for Simulation');
  }

  async get(key: string) {
    return this.data.get(key);
  }

  async set(key: string, value: string, ...args: any[]) {
    this.data.set(key, value);
    return 'OK';
  }

  async del(key: string) {
    this.data.delete(key);
    return 1;
  }

  on(event: string, callback: Function) {
    // No-op
  }
  
  async quit() {
    return 'OK';
  }

  async zremrangebyscore(key: string, min: number | string, max: number | string) {
    return 0;
  }

  async zadd(key: string, score: number | string, member: string) {
    return 1;
  }

  async zcard(key: string) {
    return 1;
  }

  async pexpire(key: string, milliseconds: number) {
    return 1;
  }
}

export class MockDB {
  constructor() {
    logger.info('Initialized MockDB for Simulation');
  }

  async query(text: string, params?: any[]) {
    logger.debug(`MockDB Query: ${text}`, params);
    // Return appropriate mock responses based on query content
    if (text.includes('SELECT 1')) {
      return { rows: [{ '?column?': 1 }] };
    }
    if (text.includes('users')) {
      return { rows: [{ id: 'mock-user-id', is_active: true, subscription_tier: 'free', messages_limit: 10, messages_used: 0 }] };
    }
    if (text.includes('conversations')) {
        return { rows: [{ id: 'mock-conv-id' }] };
    }
    if (text.includes('messages')) {
        return { rows: [] };
    }
    return { rows: [] };
  }

  async getClient() {
    return {
      query: this.query.bind(this),
      release: () => {},
    };
  }
}
