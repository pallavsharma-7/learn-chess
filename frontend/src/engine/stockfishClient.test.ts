import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import test from 'node:test';
import { applyUciMove, createGame } from '../chess/engine.ts';
import { SearchCancelledError, StockfishClient } from './stockfishClient.ts';
import { DIFFICULTY_PRESETS, type UciTransport } from './types.ts';

const require = createRequire(import.meta.url);
const { findEngine } = require('stockfish') as {
  findEngine: (flavor: string) => string;
};
const enginePath = findEngine('lite-single');

function createNodeStockfishTransport(): UciTransport {
  const child = spawn(process.execPath, [enginePath], {
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  let messageHandler: ((line: string) => void) | null = null;
  let errorHandler: ((error: Error) => void) | null = null;
  let buffer = '';

  child.stdout.setEncoding('utf8');
  child.stdout.on('data', (chunk: string) => {
    buffer += chunk;
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      if (line.trim()) {
        messageHandler?.(line);
      }
    }
  });

  child.on('error', (err) => {
    errorHandler?.(err);
  });

  return {
    postMessage(command: string) {
      if (!child.killed && child.stdin.writable) {
        child.stdin.write(`${command}\n`);
      }
    },
    onMessage(handler: (line: string) => void) {
      messageHandler = handler;
    },
    onError(handler: (error: Error) => void) {
      errorHandler = handler;
    },
    terminate() {
      child.kill();
    },
  };
}

test('initializes Stockfish via UCI and reuses engine without reloading', async () => {
  const client = new StockfishClient(createNodeStockfishTransport());
  try {
    await client.init();
    await client.init();
  } finally {
    client.dispose();
  }
});

test('calculates legal AI moves for both White and Black and applies via chess.js', async () => {
  const client = new StockfishClient(createNodeStockfishTransport());
  try {
    await client.init();
    const game = createGame();

    // AI plays White from startpos
    const whiteMove = await client.getBestMove(game.fen(), 'beginner');
    assert.equal(applyUciMove(game, whiteMove), true);
    assert.equal(game.turn(), 'b');

    // AI plays Black in response
    const blackMove = await client.getBestMove(game.fen(), 'beginner');
    assert.equal(applyUciMove(game, blackMove), true);
    assert.equal(game.turn(), 'w');
  } finally {
    client.dispose();
  }
});

test('supports all difficulty presets', async () => {
  const client = new StockfishClient(createNodeStockfishTransport());
  try {
    await client.init();
    for (const preset of DIFFICULTY_PRESETS) {
      const game = createGame();
      const move = await client.getBestMove(game.fen(), preset.id);
      assert.equal(
        applyUciMove(game, move),
        true,
        `Preset ${preset.id} returned illegal move "${move}"`
      );
    }
  } finally {
    client.dispose();
  }
});

test('cancels active calculation on stop/restart and continues cleanly', async () => {
  const client = new StockfishClient(createNodeStockfishTransport());
  try {
    await client.init();
    const game = createGame();

    const searchPromise = client.getBestMove(game.fen(), 'expert');
    client.stop();

    await assert.rejects(searchPromise, (err: unknown) => err instanceof SearchCancelledError);

    await client.newGame();
    const nextMove = await client.getBestMove(game.fen(), 'beginner');
    assert.equal(applyUciMove(game, nextMove), true);
  } finally {
    client.dispose();
  }
});

test('cleans up worker on dispose and rejects further calls', async () => {
  const client = new StockfishClient(createNodeStockfishTransport());
  await client.init();
  client.dispose();

  await assert.rejects(
    client.getBestMove(createGame().fen(), 'beginner'),
    /disposed/i
  );
});
