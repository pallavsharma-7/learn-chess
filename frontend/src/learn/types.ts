import type { LessonCategoryId, LessonDifficulty, LessonProgressRecord } from '@learn-chess/shared';
import type { BoardAnnotations } from '../chess/annotations.ts';
import type { Color } from '../chess/types.ts';

export type { LessonCategoryId, LessonDifficulty, LessonProgressRecord };

export interface LessonCategoryMeta {
  id: LessonCategoryId;
  code: string;
  title: string;
  description: string;
}

export type TeachingStageKind =
  | 'learn'
  | 'demonstrate'
  | 'understand'
  | 'practise'
  | 'review';

export interface SuggestedMove {
  uci: string;
  san: string;
  explanation: string;
  accomplishes: string;
  opponentResponse?: string;
}

export interface MoveComparison {
  id: string;
  uci: string;
  san: string;
  label: string;
  quality: 'good' | 'mistake';
  explanation: string;
  opponentReplyUci?: string;
  opponentReplySan?: string;
  opponentReplyExplanation?: string;
  annotations?: BoardAnnotations;
}

export interface DemonstrationStep {
  id: string;
  stage: 'learn' | 'demonstrate' | 'understand';
  title: string;
  fen: string;
  playerColor?: Color;
  explanation: string;
  suggestedMove?: SuggestedMove;
  comparisons?: readonly MoveComparison[];
  annotations?: BoardAnnotations;
}

export interface ExerciseStep {
  /** Accepted UCI moves (e.g. ["e2e4", "d2d4"] or ["a7a8q"]). */
  acceptedUci: readonly string[];
  /** Optional scripted opponent reply in UCI format after a correct move. */
  replyUci?: string;
  /** Feedback shown when the student plays an incorrect legal move. */
  hint: string;
  /** Optional annotation overlay shown when the student requests a hint. */
  hintAnnotations?: BoardAnnotations;
  /** Optional explanation of why common alternatives are inferior. */
  alternativesNote?: string;
}

export interface LessonExercise {
  fen: string;
  playerColor: Color;
  objective: string;
  steps: readonly ExerciseStep[];
  successFeedback: string;
  initialAnnotations?: BoardAnnotations;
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
  /** Structured teaching steps (LEARN -> DEMONSTRATE -> UNDERSTAND) before practice. */
  teachingSteps?: readonly DemonstrationStep[];
  /** Optional illustrative board position (FEN) for lessons without teachingSteps. */
  diagramFen?: string;
  /** Optional interactive exercise. */
  exercise?: LessonExercise;
  /** Optional summary shown in the REVIEW stage after completing the lesson. */
  reviewSummary?: string;
}

export type LearningProgressMap = Record<string, LessonProgressRecord>;

export interface CategoryProgressSummary {
  category: LessonCategoryMeta;
  lessons: readonly Lesson[];
  completedCount: number;
  totalCount: number;
}
