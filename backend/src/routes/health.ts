import { Router } from 'express';
import type { HealthCheckResponse } from '@learn-chess/shared';
import { env } from '../config/env.js';
import { checkDatabaseHealth } from '../db/pool.js';

export const healthRouter = Router();

healthRouter.get('/', async (_req, res, next) => {
  try {
    const database = await checkDatabaseHealth();
    const overallStatus = database.status === 'ok' ? 'ok' : 'degraded';

    const payload: HealthCheckResponse = {
      status: overallStatus,
      service: 'learn-chess-api',
      environment: env.nodeEnv,
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      database,
    };

    const httpStatus = database.status === 'down' ? 503 : 200;
    res.status(httpStatus).json(payload);
  } catch (error) {
    next(error);
  }
});

