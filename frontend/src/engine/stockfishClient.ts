import {
  getDifficultyConfig,
  type DifficultyPreset,
  type UciTransport,
} from './types.ts';

export class SearchCancelledError extends Error {
  constructor() {
    super('Engine search cancelled');
    this.name = 'SearchCancelledError';
  }
}

interface PendingWaiter {
  predicate: (line: string) => boolean;
  resolve: (line: string) => void;
  reject: (error: Error) => void;
}

export function createBrowserWorkerTransport(
  workerPath = '/stockfish/stockfish-19-lite-single.js'
): UciTransport {
  const worker = new Worker(workerPath);

  return {
    postMessage(command: string) {
      worker.postMessage(command);
    },
    onMessage(handler: (line: string) => void) {
      worker.onmessage = (event: MessageEvent<unknown>) => {
        if (typeof event.data === 'string') {
          handler(event.data);
        }
      };
    },
    onError(handler: (error: Error) => void) {
      worker.onerror = (event: ErrorEvent) => {
        handler(new Error(event.message || 'Stockfish worker error'));
      };
    },
    terminate() {
      worker.terminate();
    },
  };
}

export class StockfishClient {
  private readonly transport: UciTransport;
  private initPromise: Promise<void> | null = null;
  private initialized = false;
  private disposed = false;
  private appliedDifficulty: DifficultyPreset | null = null;
  private waiters: PendingWaiter[] = [];
  private searchGeneration = 0;
  private activeSearch: {
    reject: (error: Error) => void;
  } | null = null;

  constructor(transport: UciTransport) {
    this.transport = transport;
    this.transport.onMessage((rawLine) => this.handleLine(rawLine));
    this.transport.onError((err) => this.handleTransportError(err));
  }

  private handleLine(rawLine: string): void {
    const line = rawLine.trim();
    if (!line) {
      return;
    }

    const remaining: PendingWaiter[] = [];
    for (const waiter of this.waiters) {
      if (waiter.predicate(line)) {
        waiter.resolve(line);
      } else {
        remaining.push(waiter);
      }
    }
    this.waiters = remaining;
  }

  private handleTransportError(error: Error): void {
    this.initialized = false;
    this.initPromise = null;
    this.rejectAllWaiters(error);
  }

  private rejectAllWaiters(error: Error): void {
    const currentWaiters = this.waiters;
    this.waiters = [];
    for (const waiter of currentWaiters) {
      waiter.reject(error);
    }
    if (this.activeSearch) {
      const { reject } = this.activeSearch;
      this.activeSearch = null;
      reject(error);
    }
  }

  private waitForLine(predicate: (line: string) => boolean): Promise<string> {
    if (this.disposed) {
      return Promise.reject(new Error('Stockfish client has been disposed'));
    }
    return new Promise<string>((resolve, reject) => {
      this.waiters.push({ predicate, resolve, reject });
    });
  }

  private async ensureReady(): Promise<void> {
    const readyPromise = this.waitForLine((line) => line === 'readyok');
    this.transport.postMessage('isready');
    await readyPromise;
  }

  async init(): Promise<void> {
    if (this.disposed) {
      throw new Error('Stockfish client has been disposed');
    }
    if (this.initialized) {
      return;
    }
    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = (async () => {
      const uciOkPromise = this.waitForLine((line) => line === 'uciok');
      this.transport.postMessage('uci');
      await uciOkPromise;
      await this.ensureReady();
      this.initialized = true;
    })();

    try {
      await this.initPromise;
    } catch (error) {
      this.initPromise = null;
      throw error;
    }
  }

  async newGame(): Promise<void> {
    await this.init();
    this.stop();
    this.transport.postMessage('ucinewgame');
    await this.ensureReady();
  }

  private async applyDifficulty(preset: DifficultyPreset): Promise<void> {
    if (this.appliedDifficulty === preset) {
      return;
    }
    const config = getDifficultyConfig(preset);
    this.transport.postMessage('setoption name UCI_LimitStrength value false');
    this.transport.postMessage(`setoption name Skill Level value ${config.skillLevel}`);
    await this.ensureReady();
    this.appliedDifficulty = preset;
  }

  async getBestMove(fen: string, preset: DifficultyPreset): Promise<string> {
    if (this.activeSearch) {
      this.stop();
    }

    const generation = ++this.searchGeneration;

    await this.init();
    if (this.disposed || generation !== this.searchGeneration) {
      throw new SearchCancelledError();
    }

    await this.applyDifficulty(preset);
    if (this.disposed || generation !== this.searchGeneration) {
      throw new SearchCancelledError();
    }

    this.transport.postMessage(`position fen ${fen}`);
    await this.ensureReady();
    if (this.disposed || generation !== this.searchGeneration) {
      throw new SearchCancelledError();
    }

    const config = getDifficultyConfig(preset);

    return new Promise<string>((resolve, reject) => {
      this.activeSearch = { reject };

      this.waitForLine((line) => line.startsWith('bestmove '))
        .then((line) => {
          if (this.activeSearch) {
            this.activeSearch = null;
          }
          if (generation !== this.searchGeneration) {
            reject(new SearchCancelledError());
            return;
          }
          const parts = line.split(/\s+/);
          const move = parts[1];
          if (!move || move === '(none)') {
            reject(new Error('Engine returned no legal move'));
            return;
          }
          resolve(move);
        })
        .catch((err: unknown) => {
          this.activeSearch = null;
          reject(err instanceof Error ? err : new Error('Engine search failed'));
        });

      this.transport.postMessage(
        `go depth ${config.depth} movetime ${config.moveTimeMs}`
      );
    });
  }

  stop(): void {
    this.searchGeneration++;
    if (this.disposed) {
      return;
    }
    if (this.activeSearch) {
      const { reject } = this.activeSearch;
      this.activeSearch = null;
      this.waiters = this.waiters.filter(
        (waiter) => !waiter.predicate('bestmove a1a1')
      );
      this.transport.postMessage('stop');
      reject(new SearchCancelledError());
    }
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    this.stop();
    this.rejectAllWaiters(new Error('Stockfish client disposed'));
    this.transport.terminate();
  }
}
