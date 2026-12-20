import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import type { Lesson, LessonCategoryMeta } from '../../learn/types.ts';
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

const DEFAULT_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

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
  const initialFen = lesson.exercise?.fen ?? lesson.diagramFen ?? DEFAULT_FEN;
  const hasBoard = Boolean(lesson.exercise || lesson.diagramFen);
  const playerColor = lesson.exercise?.playerColor ?? 'w';

  const gameRef = useRef(createGame(initialFen));
  const [snapshot, setSnapshot] = useState<ChessSnapshot>(() =>
    getGameSnapshot(gameRef.current)
  );
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(
    null
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const resetLessonState = useCallback(() => {
    const targetFen = lesson.exercise?.fen ?? lesson.diagramFen ?? DEFAULT_FEN;
    gameRef.current = createGame(targetFen);
    setSnapshot(getGameSnapshot(gameRef.current));
    setSelectedSquare(null);
    setPendingPromotion(null);
    setStepIndex(0);
    setSolved(false);
    setFeedback(null);
  }, [lesson.diagramFen, lesson.exercise?.fen]);

  useEffect(() => {
    resetLessonState();
  }, [lesson.id, resetLessonState]);

  const legalTargets = useMemo(() => {
    if (!lesson.exercise || !selectedSquare || solved) {
      return new Set<Square>();
    }
    return new Set(getLegalTargetsForSquare(gameRef.current, selectedSquare));
  }, [lesson.exercise, selectedSquare, snapshot.fen, solved]);

  const submitMove = useCallback(
    (from: Square, to: Square, promotion?: PromotionPiece) => {
      if (!lesson.exercise) {
        return;
      }
      const result = evaluateExerciseMove(
        gameRef.current,
        lesson.exercise,
        stepIndex,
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
        setStepIndex(result.nextStepIndex);
        setFeedback({ tone: 'neutral', message: result.message });
        return;
      }

      if (result.status === 'lesson_complete') {
        setSolved(true);
        setFeedback({ tone: 'success', message: result.message });
        onAttempt(lesson.id, true);
      }
    },
    [lesson.exercise, lesson.id, onAttempt, stepIndex]
  );

  const handleSquareClick = useCallback(
    (square: Square) => {
      if (!lesson.exercise || solved || pendingPromotion) {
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
        submitMove(selectedSquare, square);
        return;
      }

      if (clickedPiece && clickedPiece.color === playerColor) {
        setSelectedSquare(square);
      } else {
        setSelectedSquare(null);
      }
    },
    [
      legalTargets,
      lesson.exercise,
      pendingPromotion,
      playerColor,
      selectedSquare,
      solved,
      submitMove,
    ]
  );

  const handlePromotionSelect = useCallback(
    (piece: PromotionPiece) => {
      if (!pendingPromotion) {
        return;
      }
      const { from, to } = pendingPromotion;
      setPendingPromotion(null);
      submitMove(from, to, piece);
    },
    [pendingPromotion, submitMove]
  );

  const handlePromotionCancel = useCallback(() => {
    setPendingPromotion(null);
    setSelectedSquare(null);
  }, []);

  const handleMarkConceptComplete = useCallback(() => {
    onAttempt(lesson.id, true);
    setFeedback({
      tone: 'success',
      message: 'Lesson marked as completed.',
    });
  }, [lesson.id, onAttempt]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E2DC] pb-4">
        <div className="flex items-center gap-3">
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
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPrevious}
            disabled={!hasPrevious}
            className="border border-[#D4D4D8] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={!hasNext}
            className="border border-[#D4D4D8] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Next
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center gap-6 lg:flex-row lg:items-start lg:justify-center">
        {hasBoard && (
          <ChessBoard
            board={snapshot.board}
            orientation={playerColor}
            selectedSquare={selectedSquare}
            legalTargets={legalTargets}
            lastMove={snapshot.lastMove}
            checkSquare={snapshot.checkSquare}
            isGameOver={snapshot.isGameOver}
            disabled={!lesson.exercise || solved}
            onSquareClick={handleSquareClick}
          />
        )}

        <aside className="flex w-full flex-col border border-[#E4E2DC] bg-[#FFFFFF] lg:w-96">
          <div className="border-b border-[#E4E2DC] px-6 py-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="border border-[#E4E2DC] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium capitalize text-[#52525B]">
                  {lesson.difficulty}
                </span>
                <span className="font-mono text-[11px] text-[#71717A]">
                  {lesson.estimatedMinutes} min
                </span>
              </div>
              {isCompleted && (
                <span className="font-mono text-xs font-medium text-[#3F6212]">
                  Completed
                </span>
              )}
            </div>
            <h1 className="mt-2.5 text-lg font-semibold text-[#18181B]">
              {lesson.title}
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#52525B]">
              {lesson.explanation}
            </p>
          </div>

          <div className="border-b border-[#E4E2DC] px-6 py-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
              Objectives
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#18181B]">
              {lesson.objectives.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          {lesson.exercise ? (
            <div className="px-6 py-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
                Exercise
              </h2>
              <p className="mt-1.5 border border-[#D4D0C5] bg-[#FAF9F6] px-3 py-2.5 text-xs font-medium text-[#18181B]">
                {lesson.exercise.objective}
              </p>

              {feedback && (
                <div
                  role="status"
                  className={`mt-3 border px-3 py-2.5 text-xs leading-relaxed ${
                    feedback.tone === 'success'
                      ? 'border-[#3F6212]/40 bg-[#F7FEE7] text-[#365314]'
                      : feedback.tone === 'error'
                        ? 'border-[#991B1B]/30 bg-[#FEF2F2] text-[#991B1B]'
                        : 'border-[#E4E2DC] bg-[#FAF9F6] text-[#18181B]'
                  }`}
                >
                  {feedback.message}
                </div>
              )}

              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={resetLessonState}
                  className="flex-1 border border-[#D4D4D8] bg-[#FFFFFF] py-1.5 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5]"
                >
                  Reset Exercise
                </button>
                {solved && hasNext && (
                  <button
                    type="button"
                    onClick={onNext}
                    className="flex-1 border border-[#18181B] bg-[#18181B] py-1.5 text-xs font-medium text-[#FAF9F6] hover:bg-[#27272A]"
                  >
                    Next Lesson
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="px-6 py-4">
              {feedback && (
                <div
                  role="status"
                  className="mb-3 border border-[#3F6212]/40 bg-[#F7FEE7] px-3 py-2.5 text-xs text-[#365314]"
                >
                  {feedback.message}
                </div>
              )}

              <div className="flex gap-2">
                {!isCompleted && (
                  <button
                    type="button"
                    onClick={handleMarkConceptComplete}
                    className="flex-1 border border-[#18181B] bg-[#18181B] py-1.5 text-xs font-medium text-[#FAF9F6] hover:bg-[#27272A]"
                  >
                    Mark as Completed
                  </button>
                )}
                {hasNext && (
                  <button
                    type="button"
                    onClick={onNext}
                    className="flex-1 border border-[#D4D4D8] bg-[#FFFFFF] py-1.5 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5]"
                  >
                    Next Lesson
                  </button>
                )}
              </div>
            </div>
          )}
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
