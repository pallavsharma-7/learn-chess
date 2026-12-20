import type { LessonCategoryId, LessonDifficulty, LessonProgressRecord } from '@learn-chess/shared';
import type { Color } from '../chess/types.ts';

export type { LessonCategoryId, LessonDifficulty, LessonProgressRecord };

export interface LessonCategoryMeta {
  id: LessonCategoryId;
  code: string;
  title: string;
  description: string;
}

export interface ExerciseStep {
  /** Accepted UCI moves (e.g. ["e2e4", "d2d4"] or ["a7a8q"]). */
  acceptedUci: readonly string[];
  /** Optional scripted opponent reply in UCI format after a correct move. */
  replyUci?: string;
  /** Feedback shown when the student plays an incorrect legal move. */
  hint: string;
}

export interface LessonExercise {
  fen: string;
  playerColor: Color;
  objective: string;
  steps: readonly ExerciseStep[];
  successFeedback: string;
}

export type LessonCompletionType = 'exercise' | 'concept';

export interface Lesson {
  id: string;
  categoryId: LessonCategoryId;
  title: string;
  description: string;
  difficulty: LessonDifficulty;
  estimatedMinutes: number;
  completionType: LessonCompletionType;
  explanation: string;
  objectives: readonly string[];
  /** Optional illustrative board position (FEN) for concept lessons without an exercise. */
  diagramFen?: string;
  /** Optional interactive exercise. Required when completionType is 'exercise'. */
  exercise?: LessonExercise;
}

export type LearningProgressMap = Record<string, LessonProgressRecord>;

export interface CategoryProgressSummary {
  category: LessonCategoryMeta;
  lessons: readonly Lesson[];
  completedCount: number;
  totalCount: number;
}
