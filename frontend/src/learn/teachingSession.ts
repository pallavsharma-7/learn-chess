import { applyUciMove, createGame } from '../chess/engine.ts';
import type { DemonstrationStep, Lesson, LessonExercise, TeachingStageKind } from './types.ts';

export type LessonStageItem =
  | {
      id: string;
      stage: 'learn' | 'demonstrate' | 'understand';
      label: string;
      step: DemonstrationStep;
    }
  | {
      id: string;
      stage: 'practise';
      label: string;
      exercise: LessonExercise;
    }
  | {
      id: string;
      stage: 'review';
      label: string;
      summary: string;
    };

const STAGE_LABELS: Record<TeachingStageKind, string> = {
  learn: 'Learn',
  demonstrate: 'Demonstrate',
  understand: 'Understand',
  practise: 'Practise',
  review: 'Review',
};

export function buildLessonStages(lesson: Lesson): LessonStageItem[] {
  const items: LessonStageItem[] = [];

  if (lesson.teachingSteps && lesson.teachingSteps.length > 0) {
    for (const step of lesson.teachingSteps) {
      items.push({
        id: step.id,
        stage: step.stage,
        label: STAGE_LABELS[step.stage],
        step,
      });
    }
  } else {
    items.push({
      id: `${lesson.id}-learn`,
      stage: 'learn',
      label: STAGE_LABELS.learn,
      step: {
        id: `${lesson.id}-learn`,
        stage: 'learn',
        title: lesson.title,
        fen: lesson.diagramFen ?? lesson.exercise?.fen ?? 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        playerColor: lesson.exercise?.playerColor ?? 'w',
        explanation: lesson.explanation,
        annotations: lesson.exercise?.initialAnnotations,
      },
    });
  }

  if (lesson.exercise) {
    items.push({
      id: `${lesson.id}-practise`,
      stage: 'practise',
      label: STAGE_LABELS.practise,
      exercise: lesson.exercise,
    });
  }

  items.push({
    id: `${lesson.id}-review`,
    stage: 'review',
    label: STAGE_LABELS.review,
    summary:
      lesson.reviewSummary ??
      lesson.exercise?.successFeedback ??
      lesson.explanation,
  });

  return items;
}

export function playDemoSequence(
  fen: string,
  uci: string,
  replyUci?: string
): {
  game: ReturnType<typeof createGame>;
  playedMove: boolean;
  playedReply: boolean;
} {
  const game = createGame(fen);
  const playedMove = applyUciMove(game, uci);
  let playedReply = false;
  if (playedMove && replyUci) {
    playedReply = applyUciMove(game, replyUci);
  }
  return { game, playedMove, playedReply };
}

