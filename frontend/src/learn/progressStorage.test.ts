import assert from 'node:assert/strict';
import test from 'node:test';
import { LESSON_CATEGORIES, LESSONS } from './curriculum.ts';
import {
  computeCategorySummaries,
  computeOverallProgress,
  LocalProgressStorage,
  MemoryProgressStorage,
  recordLessonAttempt,
} from './progressStorage.ts';

test('MemoryProgressStorage saves, loads, and clears progress', () => {
  const storage = new MemoryProgressStorage();
  assert.deepEqual(storage.load(), {});

  let progress = recordLessonAttempt(storage.load(), 'fund-coordinates-notation', false);
  assert.equal(progress['fund-coordinates-notation']?.completed, false);
  assert.equal(progress['fund-coordinates-notation']?.attempts, 1);

  progress = recordLessonAttempt(
    progress,
    'fund-coordinates-notation',
    true,
    '2026-12-17T08:50:00.000Z'
  );
  storage.save(progress);

  const loaded = storage.load();
  assert.equal(loaded['fund-coordinates-notation']?.completed, true);
  assert.equal(loaded['fund-coordinates-notation']?.attempts, 2);
  assert.equal(loaded['fund-coordinates-notation']?.completedAt, '2026-12-17T08:50:00.000Z');

  storage.clear();
  assert.deepEqual(storage.load(), {});
});

test('LocalProgressStorage persists across reloads using localStorage', () => {
  const store = new Map<string, string>();
  const originalWindow = (globalThis as { window?: unknown }).window;

  (globalThis as { window: unknown }).window = {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
      removeItem: (key: string) => {
        store.delete(key);
      },
    },
  };

  try {
    const storageA = new LocalProgressStorage();
    const updated = recordLessonAttempt({}, 'spec-castling', true, '2026-12-17T08:55:00.000Z');
    storageA.save(updated);

    const storageB = new LocalProgressStorage();
    const reloaded = storageB.load();
    assert.equal(reloaded['spec-castling']?.completed, true);
    assert.equal(reloaded['spec-castling']?.attempts, 1);
  } finally {
    if (originalWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window: unknown }).window = originalWindow;
    }
  }
});

test('computes category and overall progress accurately', () => {
  let progress = recordLessonAttempt({}, LESSONS[0]!.id, true);
  progress = recordLessonAttempt(progress, LESSONS[1]!.id, true);

  const overall = computeOverallProgress(LESSONS, progress);
  assert.equal(overall.completed, 2);
  assert.equal(overall.total, LESSONS.length);
  assert.equal(overall.percentage, Math.round((2 / LESSONS.length) * 100));

  const summaries = computeCategorySummaries(LESSON_CATEGORIES, LESSONS, progress);
  const fundamentals = summaries.find((s) => s.category.id === 'fundamentals');
  assert.equal(fundamentals?.completedCount, 2);
  assert.equal(
    fundamentals?.totalCount,
    LESSONS.filter((l) => l.categoryId === 'fundamentals').length
  );
});

