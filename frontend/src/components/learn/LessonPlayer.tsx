import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  cloneAnnotations,
  emptyAnnotations,
  type AnnotationColor,
  type BoardAnnotations,
} from '../../chess/annotations.ts';
import {
  createGame,
  getGameSnapshot,
  getLegalTargetsForSquare,
  isPromotionMove,
} from '../../chess/engine.ts';
import type {
  ChessSnapshot,
  PendingPromotion,
  PromotionPiece,
  Square,
} from '../../chess/types.ts';
import { evaluateExerciseMove } from '../../learn/exerciseEngine.ts';
import { buildLessonStages, playDemoSequence } from '../../learn/teachingSession.ts';
import type { Lesson, LessonCategoryMeta, MoveComparison } from '../../learn/types.ts';
import { AnnotationToolbar } from '../chess/AnnotationToolbar.tsx';
import { ChessBoard } from '../chess/ChessBoard.tsx';
import { PromotionModal } from '../chess/PromotionModal.tsx';

interface LessonPlayerProps {
  lesson: Lesson;
  category: LessonCategoryMeta;
  isCompleted: boolean;
  hasPrevious: boolean;
  hasNext: boolean;
  onBack: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onAttempt: (lessonId: string, completed: boolean) => void;
}

interface FeedbackState {
  tone: 'neutral' | 'error' | 'success';
  message: string;
}

export function LessonPlayer({
  lesson,
  category,
  isCompleted,
  hasPrevious,
  hasNext,
  onBack,
  onPrevious,
  onNext,
  onAttempt,
}: LessonPlayerProps) {
  const stages = useMemo(() => buildLessonStages(lesson), [lesson]);
  const [stageIdx, setStageIdx] = useState(0);
  const currentStage = stages[stageIdx] ?? stages[0]!;

  const gameRef = useRef(createGame());
  const [snapshot, setSnapshot] = useState<ChessSnapshot>(() =>
    getGameSnapshot(gameRef.current)
  );
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(
    null
  );

  // Demonstration / Comparison state
  const [demoPlayed, setDemoPlayed] = useState(false);
  const [activeComparison, setActiveComparison] = useState<MoveComparison | null>(
    null
  );

  // Exercise state
  const [exerciseStepIdx, setExerciseStepIdx] = useState(0);
  const [solved, setSolved] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  // Board annotations state
  const [annotationColor, setAnnotationColor] = useState<AnnotationColor>('green');
  const [annotations, setAnnotations] = useState<BoardAnnotations>(emptyAnnotations);

  const loadStagePosition = useCallback(
    (idx: number) => {
      const target = stages[idx];
      if (!target) return;

      setSelectedSquare(null);
      setPendingPromotion(null);
      setDemoPlayed(false);
      setActiveComparison(null);
      setExerciseStepIdx(0);
      setSolved(false);
      setShowHint(false);
      setFeedback(null);

      if (target.stage === 'practise') {
        gameRef.current = createGame(target.exercise.fen);
        setAnnotations(cloneAnnotations(target.exercise.initialAnnotations));
      } else if (target.stage === 'review') {
        const lastFen =
          lesson.exercise?.fen ??
          lesson.diagramFen ??
          'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
        gameRef.current = createGame(lastFen);
        setAnnotations(emptyAnnotations());
      } else {
        gameRef.current = createGame(target.step.fen);
        setAnnotations(cloneAnnotations(target.step.annotations));
      }

      setSnapshot(getGameSnapshot(gameRef.current));
    },
    [lesson.diagramFen, lesson.exercise?.fen, stages]
  );

  useEffect(() => {
    setStageIdx(0);
    loadStagePosition(0);
  }, [lesson.id, loadStagePosition]);

  const goToStage = useCallback(
    (nextIdx: number) => {
      if (nextIdx < 0 || nextIdx >= stages.length) return;
      setStageIdx(nextIdx);
      loadStagePosition(nextIdx);

      const nextStage = stages[nextIdx];
      if (
        nextStage?.stage === 'review' &&
        lesson.completionType === 'concept' &&
        !isCompleted
      ) {
        onAttempt(lesson.id, true);
      }
    },
    [isCompleted, lesson.completionType, lesson.id, loadStagePosition, onAttempt, stages]
  );

  const handlePlaySuggestedMove = useCallback(() => {
    if (
      currentStage.stage !== 'learn' &&
      currentStage.stage !== 'demonstrate' &&
      currentStage.stage !== 'understand'
    ) {
      return;
    }
    const { step } = currentStage;
    if (!step.suggestedMove) return;

    const { game, playedMove } = playDemoSequence(step.fen, step.suggestedMove.uci);
    if (playedMove) {
      gameRef.current = game;
      setSnapshot(getGameSnapshot(game));
      setDemoPlayed(true);
    }
  }, [currentStage]);

  const handleSelectComparison = useCallback(
    (comp: MoveComparison) => {
      if (
        currentStage.stage !== 'learn' &&
        currentStage.stage !== 'demonstrate' &&
        currentStage.stage !== 'understand'
      ) {
        return;
      }
      const { game, playedMove } = playDemoSequence(
        currentStage.step.fen,
        comp.uci,
        comp.opponentReplyUci
      );
      if (playedMove) {
        gameRef.current = game;
        setSnapshot(getGameSnapshot(game));
        setActiveComparison(comp);
        setAnnotations(cloneAnnotations(comp.annotations));
      }
    },
    [currentStage]
  );

  const handleResetDemo = useCallback(() => {
    loadStagePosition(stageIdx);
  }, [loadStagePosition, stageIdx]);

  const isPractise = currentStage.stage === 'practise';
  const playerColor =
    currentStage.stage === 'practise'
      ? currentStage.exercise.playerColor
      : currentStage.stage === 'review'
        ? lesson.exercise?.playerColor ?? 'w'
        : currentStage.step.playerColor ?? 'w';

  const legalTargets = useMemo(() => {
    if (!isPractise || !selectedSquare || solved) {
      return new Set<Square>();
    }
    return new Set(getLegalTargetsForSquare(gameRef.current, selectedSquare));
  }, [isPractise, selectedSquare, snapshot.fen, solved]);

  const submitExerciseMove = useCallback(
    (from: Square, to: Square, promotion?: PromotionPiece) => {
      if (currentStage.stage !== 'practise') return;

      const result = evaluateExerciseMove(
        gameRef.current,
        currentStage.exercise,
        exerciseStepIdx,
        from,
        to,
        promotion
      );

      setSelectedSquare(null);
      setSnapshot(getGameSnapshot(gameRef.current));

      if (result.status === 'incorrect') {
        setFeedback({ tone: 'error', message: result.message });
        onAttempt(lesson.id, false);
        return;
      }

      if (result.status === 'step_complete') {
        setExerciseStepIdx(result.nextStepIndex);
        setShowHint(false);
        setFeedback({ tone: 'neutral', message: result.message });
        return;
      }

      if (result.status === 'lesson_complete') {
        setSolved(true);
        setFeedback({ tone: 'success', message: result.message });
        onAttempt(lesson.id, true);
      }
    },
    [currentStage, exerciseStepIdx, lesson.id, onAttempt]
  );

  const handleSquareClick = useCallback(
    (square: Square) => {
      if (!isPractise || solved || pendingPromotion) {
        return;
      }

      const game = gameRef.current;
      const clickedPiece = game.get(square);

      if (selectedSquare === null) {
        if (clickedPiece && clickedPiece.color === playerColor) {
          setSelectedSquare(square);
        }
        return;
      }

      if (selectedSquare === square) {
        setSelectedSquare(null);
        return;
      }

      if (legalTargets.has(square)) {
        if (isPromotionMove(game, selectedSquare, square)) {
          setPendingPromotion({
            from: selectedSquare,
            to: square,
            color: playerColor,
          });
          return;
        }
        submitExerciseMove(selectedSquare, square);
        return;
      }

      if (clickedPiece && clickedPiece.color === playerColor) {
        setSelectedSquare(square);
      } else {
        setSelectedSquare(null);
      }
    },
    [
      isPractise,
      legalTargets,
      pendingPromotion,
      playerColor,
      selectedSquare,
      solved,
      submitExerciseMove,
    ]
  );

  const handlePromotionSelect = useCallback(
    (piece: PromotionPiece) => {
      if (!pendingPromotion) return;
      const { from, to } = pendingPromotion;
      setPendingPromotion(null);
      submitExerciseMove(from, to, piece);
    },
    [pendingPromotion, submitExerciseMove]
  );

  const handlePromotionCancel = useCallback(() => {
    setPendingPromotion(null);
    setSelectedSquare(null);
  }, []);

  const handleToggleHint = useCallback(() => {
    if (currentStage.stage !== 'practise') return;
    const step = currentStage.exercise.steps[exerciseStepIdx];
    const nextShow = !showHint;
    setShowHint(nextShow);
    if (nextShow && step?.hintAnnotations) {
      setAnnotations(cloneAnnotations(step.hintAnnotations));
    } else if (!nextShow) {
      setAnnotations(cloneAnnotations(currentStage.exercise.initialAnnotations));
    }
  }, [currentStage, exerciseStepIdx, showHint]);

  const hasAnnotations =
    annotations.arrows.length > 0 || annotations.highlights.length > 0;
  const activeExerciseStep =
    currentStage.stage === 'practise'
      ? currentStage.exercise.steps[exerciseStepIdx]
      : undefined;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E2DC] pb-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="border border-[#D4D4D8] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5]"
          >
            &larr; All Lessons
          </button>
          <span className="font-mono text-xs text-[#71717A]">
            {category.code}. {category.title}
          </span>
          <span className="text-xs text-[#D4D0C5]">/</span>
          <span className="text-xs font-semibold text-[#18181B]">
            {lesson.title}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPrevious}
            disabled={!hasPrevious}
            className="border border-[#D4D4D8] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Prev Lesson
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={!hasNext}
            className="border border-[#D4D4D8] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Next Lesson
          </button>
        </div>
      </div>

      <nav
        aria-label="Lesson stages"
        className="flex flex-wrap items-center gap-1.5 border border-[#E4E2DC] bg-[#FFFFFF] p-2"
      >
        {stages.map((item, idx) => {
          const isCurrent = idx === stageIdx;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => goToStage(idx)}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium ${
                isCurrent
                  ? 'bg-[#18181B] text-[#FAF9F6]'
                  : 'bg-[#FAF9F6] text-[#52525B] hover:bg-[#F1EFEA] hover:text-[#18181B]'
              }`}
            >
              <span className="font-mono text-[10px] opacity-75">{idx + 1}.</span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="flex flex-col items-center gap-6 lg:flex-row lg:items-start lg:justify-center">
        <div className="flex w-full max-w-[560px] flex-col items-center">
          <ChessBoard
            board={snapshot.board}
            orientation={playerColor}
            selectedSquare={selectedSquare}
            legalTargets={legalTargets}
            lastMove={snapshot.lastMove}
            checkSquare={snapshot.checkSquare}
            isGameOver={snapshot.isGameOver}
            disabled={!isPractise || solved}
            onSquareClick={handleSquareClick}
            annotations={annotations}
            onAnnotationsChange={setAnnotations}
            annotationColor={annotationColor}
            allowAnnotations={true}
          />
          <AnnotationToolbar
            activeColor={annotationColor}
            hasAnnotations={hasAnnotations}
            onSelectColor={setAnnotationColor}
            onClear={() => setAnnotations(emptyAnnotations())}
          />
        </div>

        <aside className="flex w-full flex-col border border-[#E4E2DC] bg-[#FFFFFF] lg:w-96">
          <div className="flex items-center justify-between border-b border-[#E4E2DC] px-6 py-3">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#52525B]">
                {currentStage.label}
              </span>
              <span className="text-xs text-[#D4D0C5]">&middot;</span>
              <span className="font-mono text-[11px] text-[#71717A]">
                Step {stageIdx + 1} of {stages.length}
              </span>
            </div>
            {isCompleted && (
              <span className="font-mono text-xs font-medium text-[#3F6212]">
                Completed
              </span>
            )}
          </div>

          {(currentStage.stage === 'learn' ||
            currentStage.stage === 'demonstrate' ||
            currentStage.stage === 'understand') && (
            <div className="space-y-4 px-6 py-5">
              <div>
                <h1 className="text-base font-semibold text-[#18181B]">
                  {currentStage.step.title}
                </h1>
                <p className="mt-2 text-xs leading-relaxed text-[#52525B]">
                  {currentStage.step.explanation}
                </p>
              </div>

              {currentStage.step.suggestedMove && (
                <div className="space-y-3 border-t border-[#E4E2DC] pt-4">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handlePlaySuggestedMove}
                      disabled={demoPlayed}
                      className="flex-1 border border-[#18181B] bg-[#18181B] py-1.5 text-xs font-medium text-[#FAF9F6] hover:bg-[#27272A] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      Play {currentStage.step.suggestedMove.san}
                    </button>
                    <button
                      type="button"
                      onClick={handleResetDemo}
                      disabled={!demoPlayed}
                      className="border border-[#D4D4D8] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      Reset
                    </button>
                  </div>

                  <div className="border border-[#E4E2DC] bg-[#FAF9F6] p-3 text-xs leading-relaxed text-[#18181B]">
                    <p className="font-medium">
                      {currentStage.step.suggestedMove.explanation}
                    </p>
                    <p className="mt-1.5 text-[#52525B]">
                      <span className="font-semibold text-[#18181B]">Accomplishes: </span>
                      {currentStage.step.suggestedMove.accomplishes}
                    </p>
                    {currentStage.step.suggestedMove.opponentResponse && (
                      <p className="mt-1 text-[#52525B]">
                        <span className="font-semibold text-[#18181B]">Typical reply: </span>
                        {currentStage.step.suggestedMove.opponentResponse}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {currentStage.step.comparisons && (
                <div className="space-y-3 border-t border-[#E4E2DC] pt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                    Compare Moves
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {currentStage.step.comparisons.map((comp) => {
                      const isSelectedComp = activeComparison?.id === comp.id;
                      return (
                        <button
                          key={comp.id}
                          type="button"
                          onClick={() => handleSelectComparison(comp)}
                          className={`border px-2.5 py-2 text-left text-xs font-medium ${
                            isSelectedComp
                              ? 'border-[#18181B] bg-[#18181B] text-[#FAF9F6]'
                              : 'border-[#D4D4D8] bg-[#FAF9F6] text-[#18181B] hover:bg-[#F1EFEA]'
                          }`}
                        >
                          {comp.label}
                        </button>
                      );
                    })}
                  </div>

                  {activeComparison && (
                    <div
                      className={`border p-3 text-xs leading-relaxed ${
                        activeComparison.quality === 'good'
                          ? 'border-[#3F6212]/40 bg-[#F7FEE7] text-[#365314]'
                          : 'border-[#991B1B]/30 bg-[#FEF2F2] text-[#991B1B]'
                      }`}
                    >
                      <p className="font-semibold">
                        {activeComparison.san}
                        {activeComparison.opponentReplySan
                          ? ` (${activeComparison.opponentReplySan})`
                          : ''}
                      </p>
                      <p className="mt-1">{activeComparison.explanation}</p>
                      {activeComparison.opponentReplyExplanation && (
                        <p className="mt-1.5 opacity-90">
                          {activeComparison.opponentReplyExplanation}
                        </p>
                      )}
                    </div>
                  )}

                  {activeComparison && (
                    <button
                      type="button"
                      onClick={handleResetDemo}
                      className="w-full border border-[#D4D4D8] bg-[#FFFFFF] py-1.5 text-xs font-medium text-[#52525B] hover:bg-[#F4F4F5]"
                    >
                      Reset Position
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {currentStage.stage === 'practise' && (
            <div className="space-y-4 px-6 py-5">
              <div>
                <h1 className="text-base font-semibold text-[#18181B]">
                  Your Turn to Practise
                </h1>
                <p className="mt-2 border border-[#D4D0C5] bg-[#FAF9F6] px-3 py-2.5 text-xs font-medium text-[#18181B]">
                  {currentStage.exercise.objective}
                </p>
              </div>

              {showHint && activeExerciseStep && (
                <div className="border border-[#B45309]/30 bg-[#FFFBEB] px-3 py-2.5 text-xs leading-relaxed text-[#78350F]">
                  <p className="font-semibold">Hint</p>
                  <p className="mt-1">{activeExerciseStep.hint}</p>
                </div>
              )}

              {feedback && (
                <div
                  role="status"
                  className={`border px-3 py-2.5 text-xs leading-relaxed ${
                    feedback.tone === 'success'
                      ? 'border-[#3F6212]/40 bg-[#F7FEE7] text-[#365314]'
                      : feedback.tone === 'error'
                        ? 'border-[#991B1B]/30 bg-[#FEF2F2] text-[#991B1B]'
                        : 'border-[#E4E2DC] bg-[#FAF9F6] text-[#18181B]'
                  }`}
                >
                  <p>{feedback.message}</p>
                  {feedback.tone === 'success' &&
                    activeExerciseStep?.alternativesNote && (
                      <p className="mt-2 border-t border-[#3F6212]/20 pt-2 text-[#365314]/90">
                        {activeExerciseStep.alternativesNote}
                      </p>
                    )}
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleToggleHint}
                  disabled={solved}
                  className="flex-1 border border-[#D4D4D8] bg-[#FFFFFF] py-1.5 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {showHint ? 'Hide Hint' : 'Show Hint'}
                </button>
                <button
                  type="button"
                  onClick={() => loadStagePosition(stageIdx)}
                  className="flex-1 border border-[#D4D4D8] bg-[#FFFFFF] py-1.5 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5]"
                >
                  Reset Exercise
                </button>
              </div>
            </div>
          )}

          {currentStage.stage === 'review' && (
            <div className="space-y-4 px-6 py-5">
              <div>
                <h1 className="text-base font-semibold text-[#18181B]">
                  Lesson Review
                </h1>
                <p className="mt-2 text-xs leading-relaxed text-[#52525B]">
                  {currentStage.summary}
                </p>
              </div>

              <div className="border-t border-[#E4E2DC] pt-4">
                <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                  Key Takeaways
                </h2>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#18181B]">
                  {lesson.objectives.map((obj) => (
                    <li key={obj}>{obj}</li>
                  ))}
                </ul>
              </div>

              {lesson.completionType === 'concept' && !isCompleted && (
                <button
                  type="button"
                  onClick={() => onAttempt(lesson.id, true)}
                  className="w-full border border-[#18181B] bg-[#18181B] py-1.5 text-xs font-medium text-[#FAF9F6] hover:bg-[#27272A]"
                >
                  Mark as Completed
                </button>
              )}
            </div>
          )}

          <div className="flex gap-2 border-t border-[#E4E2DC] bg-[#FAFAF9] px-6 py-3">
            <button
              type="button"
              onClick={() => goToStage(stageIdx - 1)}
              disabled={stageIdx === 0}
              className="flex-1 border border-[#D4D4D8] bg-[#FFFFFF] py-1.5 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5] disabled:cursor-not-allowed disabled:opacity-45"
            >
              Previous Step
            </button>
            {stageIdx < stages.length - 1 ? (
              <button
                type="button"
                onClick={() => goToStage(stageIdx + 1)}
                className="flex-1 border border-[#18181B] bg-[#18181B] py-1.5 text-xs font-medium text-[#FAF9F6] hover:bg-[#27272A]"
              >
                {stages[stageIdx + 1]?.stage === 'practise'
                  ? 'Start Practice'
                  : 'Next Step'}
              </button>
            ) : hasNext ? (
              <button
                type="button"
                onClick={onNext}
                className="flex-1 border border-[#18181B] bg-[#18181B] py-1.5 text-xs font-medium text-[#FAF9F6] hover:bg-[#27272A]"
              >
                Next Lesson
              </button>
            ) : (
              <button
                type="button"
                onClick={onBack}
                className="flex-1 border border-[#18181B] bg-[#18181B] py-1.5 text-xs font-medium text-[#FAF9F6] hover:bg-[#27272A]"
              >
                All Lessons
              </button>
            )}
          </div>
        </aside>
      </div>

      {pendingPromotion && (
        <PromotionModal
          color={pendingPromotion.color}
          onSelect={handlePromotionSelect}
          onCancel={handlePromotionCancel}
        />
      )}
    </div>
  );
}
