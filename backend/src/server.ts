import { createApp } from './app.js';
import { env } from './config/env.js';
import { closeDatabasePool } from './db/pool.js';

const app = createApp();

const server = app.listen(env.port, () => {
  console.log(`[api] Listening on http://localhost:${env.port} (${env.nodeEnv})`);
});

async function shutdown(signal: string): Promise<void> {
  console.log(`[api] Received ${signal}, shutting down...`);
  server.close(async (err) => {
    if (err) {
      console.error('[api] Error closing HTTP server:', err);
      process.exit(1);
    }
    await closeDatabasePool();
    process.exit(0);
  });
}

process.on('SIGINT', () => {
  void shutdown('SIGINT');
});

process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});

