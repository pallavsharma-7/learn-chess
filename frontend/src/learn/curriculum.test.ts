import assert from 'node:assert/strict';
import test from 'node:test';
import { applyUciMove, createGame } from '../chess/engine.ts';
import type { PromotionPiece, Square } from '../chess/types.ts';
import { LESSON_CATEGORIES, LESSONS } from './curriculum.ts';
import { evaluateExerciseMove } from './exerciseEngine.ts';

function splitUci(uci: string): {
  from: Square;
  to: Square;
  promotion?: PromotionPiece;
} {
  return {
    from: uci.slice(0, 2) as Square,
    to: uci.slice(2, 4) as Square,
    promotion: (uci.length === 5 ? uci[4] : undefined) as PromotionPiece | undefined,
  };
}

test('curriculum covers all 6 categories with valid metadata and unique IDs', () => {
  assert.equal(LESSON_CATEGORIES.length, 6);
  const categoryIds = new Set(LESSON_CATEGORIES.map((c) => c.id));
  const lessonIds = new Set<string>();

  for (const lesson of LESSONS) {
    assert.equal(lessonIds.has(lesson.id), false, `Duplicate lesson ID: ${lesson.id}`);
    lessonIds.add(lesson.id);
    assert.equal(categoryIds.has(lesson.categoryId), true, `Invalid category on ${lesson.id}`);
    assert.ok(lesson.description.trim().length > 0, `Missing description on ${lesson.id}`);
    assert.ok(lesson.estimatedMinutes > 0, `Invalid estimatedMinutes on ${lesson.id}`);
    assert.ok(lesson.objectives.length > 0, `Missing objectives on ${lesson.id}`);

    if (lesson.completionType === 'exercise') {
      assert.ok(lesson.exercise, `Exercise lesson ${lesson.id} must define exercise`);
      assert.ok(lesson.exercise.steps.length > 0, `Missing exercise steps on ${lesson.id}`);
    } else {
      assert.equal(lesson.completionType, 'concept');
      if (lesson.diagramFen) {
        const diagramGame = createGame(lesson.diagramFen);
        assert.ok(diagramGame.fen().length > 0);
      }
    }
  }

  for (const category of LESSON_CATEGORIES) {
    const count = LESSONS.filter((l) => l.categoryId === category.id).length;
    assert.ok(count >= 2, `Category ${category.id} should have at least 2 lessons`);
  }
});

test('every exercise has a valid FEN and every accepted solution move passes chess.js validation', () => {
  for (const lesson of LESSONS) {
    if (!lesson.exercise) continue;
    const { exercise } = lesson;

    for (let stepIdx = 0; stepIdx < exercise.steps.length; stepIdx++) {
      const step = exercise.steps[stepIdx]!;
      assert.ok(step.acceptedUci.length > 0, `No accepted moves in ${lesson.id} step ${stepIdx}`);

      for (const uci of step.acceptedUci) {
        const game = createGame(exercise.fen);
        for (let prev = 0; prev < stepIdx; prev++) {
          const prevStep = exercise.steps[prev]!;
          assert.equal(applyUciMove(game, prevStep.acceptedUci[0]!), true);
          if (prevStep.replyUci) {
            assert.equal(applyUciMove(game, prevStep.replyUci), true);
          }
        }

        const { from, to, promotion } = splitUci(uci);
        const result = evaluateExerciseMove(game, exercise, stepIdx, from, to, promotion);
        const expectedStatus =
          stepIdx === exercise.steps.length - 1 ? 'lesson_complete' : 'step_complete';
        assert.equal(
          result.status,
          expectedStatus,
          `Expected ${expectedStatus} for ${lesson.id} move ${uci}, got ${result.status}`
        );
      }
    }
  }
});

test('incorrect legal moves revert the board and return step hint', () => {
  const lesson = LESSONS.find((l) => l.id === 'fund-coordinates-notation')!;
  assert.ok(lesson.exercise);
  const game = createGame(lesson.exercise.fen);
  const initialFen = game.fen();

  const result = evaluateExerciseMove(game, lesson.exercise, 0, 'a2', 'a3');
  assert.equal(result.status, 'incorrect');
  assert.equal(result.message, lesson.exercise.steps[0]!.hint);
  assert.equal(game.fen(), initialFen);
});

test('illegal moves are rejected without modifying board', () => {
  const lesson = LESSONS.find((l) => l.id === 'fund-coordinates-notation')!;
  assert.ok(lesson.exercise);
  const game = createGame(lesson.exercise.fen);
  const initialFen = game.fen();

  const result = evaluateExerciseMove(game, lesson.exercise, 0, 'e2', 'e5');
  assert.equal(result.status, 'illegal');
  assert.equal(game.fen(), initialFen);
});

test('completed exercise can be reset and attempted again', () => {
  const lesson = LESSONS.find((l) => l.id === 'spec-promotion')!;
  assert.ok(lesson.exercise);

  const game = createGame(lesson.exercise.fen);
  const firstRun = evaluateExerciseMove(game, lesson.exercise, 0, 'a7', 'a8', 'q');
  assert.equal(firstRun.status, 'lesson_complete');
  assert.notEqual(game.fen(), lesson.exercise.fen);

  const resetGame = createGame(lesson.exercise.fen);
  assert.equal(resetGame.fen(), lesson.exercise.fen);
  const retryRun = evaluateExerciseMove(resetGame, lesson.exercise, 0, 'a7', 'a8', 'q');
  assert.equal(retryRun.status, 'lesson_complete');
});
