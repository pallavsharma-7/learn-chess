import type {
  CategoryProgressSummary,
  LearningProgressMap,
  Lesson,
  LessonCategoryMeta,
  LessonProgressRecord,
} from './types.ts';

export const PROGRESS_STORAGE_KEY = 'learn-chess:lesson-progress:v1';

export interface ProgressStorage {
  readonly modeLabel: string;
  load(): LearningProgressMap;
  save(progress: LearningProgressMap): void;
  clear(): void;
}

export class MemoryProgressStorage implements ProgressStorage {
  readonly modeLabel = 'In-memory session storage';
  private data: LearningProgressMap = {};

  load(): LearningProgressMap {
    return { ...this.data };
  }

  save(progress: LearningProgressMap): void {
    this.data = { ...progress };
  }

  clear(): void {
    this.data = {};
  }
}

export class LocalProgressStorage implements ProgressStorage {
  readonly modeLabel = 'Local browser storage (PostgreSQL not connected)';
  private readonly key: string;

  constructor(key = PROGRESS_STORAGE_KEY) {
    this.key = key;
  }

  load(): LearningProgressMap {
    if (typeof window === 'undefined' || !window.localStorage) {
      return {};
    }
    try {
      const raw = window.localStorage.getItem(this.key);
      if (!raw) {
        return {};
      }
      const parsed = JSON.parse(raw) as unknown;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return {};
      }
      const sanitized: LearningProgressMap = {};
      for (const [lessonId, value] of Object.entries(parsed)) {
        if (
          value &&
          typeof value === 'object' &&
          typeof (value as LessonProgressRecord).completed === 'boolean' &&
          typeof (value as LessonProgressRecord).attempts === 'number'
        ) {
          sanitized[lessonId] = {
            lessonId,
            completed: (value as LessonProgressRecord).completed,
            completedAt:
              typeof (value as LessonProgressRecord).completedAt === 'string'
                ? (value as LessonProgressRecord).completedAt
                : null,
            attempts: (value as LessonProgressRecord).attempts,
          };
        }
      }
      return sanitized;
    } catch {
      return {};
    }
  }

  save(progress: LearningProgressMap): void {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    try {
      window.localStorage.setItem(this.key, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }

  clear(): void {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    try {
      window.localStorage.removeItem(this.key);
    } catch {
      // Ignore storage errors cleanly
    }
  }
}

export function createProgressStorage(): ProgressStorage {
  if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
    return new LocalProgressStorage();
  }
  return new MemoryProgressStorage();
}

export function recordLessonAttempt(
  progress: LearningProgressMap,
  lessonId: string,
  completed: boolean,
  nowIso = new Date().toISOString()
): LearningProgressMap {
  const existing = progress[lessonId];
  const nextCompleted = Boolean(existing?.completed || completed);
  const nextCompletedAt =
    existing?.completedAt ?? (completed ? nowIso : null);

  return {
    ...progress,
    [lessonId]: {
      lessonId,
      completed: nextCompleted,
      completedAt: nextCompletedAt,
      attempts: (existing?.attempts ?? 0) + 1,
    },
  };
}

export function computeCategorySummaries(
  categories: readonly LessonCategoryMeta[],
  lessons: readonly Lesson[],
  progress: LearningProgressMap
): CategoryProgressSummary[] {
  return categories.map((category) => {
    const categoryLessons = lessons.filter(
      (lesson) => lesson.categoryId === category.id
    );
    const completedCount = categoryLessons.filter(
      (lesson) => progress[lesson.id]?.completed
    ).length;

    return {
      category,
      lessons: categoryLessons,
      completedCount,
      totalCount: categoryLessons.length,
    };
  });
}

export function computeOverallProgress(
  lessons: readonly Lesson[],
  progress: LearningProgressMap
): { completed: number; total: number; percentage: number } {
  const total = lessons.length;
  const completed = lessons.filter((lesson) => progress[lesson.id]?.completed).length;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { completed, total, percentage };
}

