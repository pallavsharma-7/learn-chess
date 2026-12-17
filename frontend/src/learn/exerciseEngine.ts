import { applyUciMove, createGame, undoLastMove } from '../chess/engine.ts';
import type { PromotionPiece, Square } from '../chess/types.ts';
import type { LessonExercise } from './types.ts';

export type ExerciseMoveResult =
  | { status: 'illegal'; message: string }
  | { status: 'incorrect'; message: string }
  | { status: 'step_complete'; nextStepIndex: number; message: string }
  | { status: 'lesson_complete'; message: string };

export function toUciMove(
  from: Square,
  to: Square,
  promotion?: PromotionPiece
): string {
  return promotion ? `${from}${to}${promotion}` : `${from}${to}`;
}

export function evaluateExerciseMove(
  game: ReturnType<typeof createGame>,
  exercise: LessonExercise,
  stepIndex: number,
  from: Square,
  to: Square,
  promotion?: PromotionPiece
): ExerciseMoveResult {
  const step = exercise.steps[stepIndex];
  if (!step) {
    return {
      status: 'lesson_complete',
      message: exercise.successFeedback,
    };
  }

  const uciMove = toUciMove(from, to, promotion);
  const applied = applyUciMove(game, uciMove);
  if (!applied) {
    return {
      status: 'illegal',
      message: 'That move is not legal in this position.',
    };
  }

  if (!step.acceptedUci.includes(uciMove)) {
    undoLastMove(game);
    return {
      status: 'incorrect',
      message: step.hint,
    };
  }

  const nextStepIndex = stepIndex + 1;
  if (nextStepIndex >= exercise.steps.length) {
    return {
      status: 'lesson_complete',
      message: exercise.successFeedback,
    };
  }

  if (step.replyUci) {
    applyUciMove(game, step.replyUci);
  }

  return {
    status: 'step_complete',
    nextStepIndex,
    message: 'Correct move. Continue the sequence.',
  };
}

