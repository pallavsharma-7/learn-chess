import assert from 'node:assert/strict';
import test from 'node:test';
import { createGame } from '../chess/engine.ts';
import { LESSONS } from './curriculum.ts';
import { buildLessonStages, playDemoSequence } from './teachingSession.ts';

test('every teachingStep FEN, suggestedMove, and comparison move is legal in chess.js', () => {
  for (const lesson of LESSONS) {
    if (!lesson.teachingSteps) continue;

    for (const step of lesson.teachingSteps) {
      const base = createGame(step.fen);
      assert.ok(base.fen().length > 0);

      if (step.suggestedMove) {
        const result = playDemoSequence(step.fen, step.suggestedMove.uci);
        assert.equal(
          result.playedMove,
          true,
          `Illegal suggestedMove ${step.suggestedMove.uci} in ${lesson.id}/${step.id}`
        );
      }

      if (step.comparisons) {
        for (const comp of step.comparisons) {
          const result = playDemoSequence(step.fen, comp.uci, comp.opponentReplyUci);
          assert.equal(
            result.playedMove,
            true,
            `Illegal comparison move ${comp.uci} in ${lesson.id}/${step.id}`
          );
          if (comp.opponentReplyUci) {
            assert.equal(
              result.playedReply,
              true,
              `Illegal comparison reply ${comp.opponentReplyUci} in ${lesson.id}/${step.id}`
            );
          }
        }
      }
    }
  }
});

test('Understanding Opening Principles builds full 5-stage teaching progression', () => {
  const lesson = LESSONS.find((l) => l.id === 'open-principles-overview');
  assert.ok(lesson);

  const stages = buildLessonStages(lesson);
  assert.equal(stages.length, 7);
  assert.equal(stages[0]?.stage, 'learn');
  assert.equal(stages[1]?.stage, 'demonstrate');
  assert.equal(stages[2]?.stage, 'demonstrate');
  assert.equal(stages[3]?.stage, 'understand');
  assert.equal(stages[4]?.stage, 'demonstrate');
  assert.equal(stages[5]?.stage, 'practise');
  assert.equal(stages[6]?.stage, 'review');

  // Verify central squares are highlighted in Stage 1
  const learnStage = stages[0];
  assert.equal(learnStage?.stage, 'learn');
  if (learnStage?.stage === 'learn') {
    const highlightedSquares = learnStage.step.annotations?.highlights.map((h) => h.square);
    assert.deepEqual(highlightedSquares?.sort(), ['d4', 'd5', 'e4', 'e5']);
  }
});

