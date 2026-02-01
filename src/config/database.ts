import { Pool } from 'pg';
import { env } from './env';
import { logger } from '../utils/logger';
import { MockDB } from '../utils/simulation';

let dbExport;

if (env.SIMULATION) {
  const mock = new MockDB();
  dbExport = {
    query: mock.query.bind(mock),
    getClient: mock.getClient.bind(mock),
  };
} else {
  const pool = new Pool({
    connectionString: env.DATABASE_URL,
    max: 20, // max connections
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  });

  pool.on('error', (err, client) => {
    logger.error('Unexpected error on idle client', err);
    process.exit(-1);
  });

  dbExport = {
    query: (text: string, params?: any[]) => pool.query(text, params),
    getClient: () => pool.connect(),
  };
}

export const db = dbExport;
