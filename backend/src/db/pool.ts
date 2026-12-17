import { Pool } from 'pg';
import type { DatabaseHealth } from '@learn-chess/shared';
import { env } from '../config/env.js';

let pool: Pool | null = null;

export function getDatabasePool(): Pool | null {
  if (!env.databaseUrl) {
    return null;
  }

  if (!pool) {
    pool = new Pool({
      connectionString: env.databaseUrl,
      connectionTimeoutMillis: 3000,
    });
  }

  return pool;
}

export async function checkDatabaseHealth(): Promise<DatabaseHealth> {
  const dbPool = getDatabasePool();
  if (!dbPool) {
    return {
      status: 'unconfigured',
      message: 'DATABASE_URL is not set',
    };
  }

  const startedAt = performance.now();
  try {
    await dbPool.query('SELECT 1');
    const latencyMs = Math.round(performance.now() - startedAt);
    return {
      status: 'ok',
      latencyMs,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown database error';
    return {
      status: 'down',
      message,
    };
  }
}

export async function closeDatabasePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

