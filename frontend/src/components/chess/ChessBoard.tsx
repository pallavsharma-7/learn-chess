import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ANNOTATION_COLORS,
  emptyAnnotations,
  pointToSquare,
  squareCenterPercent,
  toggleArrow,
  toggleHighlight,
  type AnnotationColor,
  type BoardAnnotations,
} from '../../chess/annotations.ts';
import type { BoardCell, Color, LastMove, Square } from '../../chess/types.ts';
import { ChessPiece } from './ChessPiece.tsx';

interface ChessBoardProps {
  board: BoardCell[][];
  orientation?: Color;
  selectedSquare: Square | null;
  legalTargets: Set<Square>;
  lastMove: LastMove | null;
  checkSquare: Square | null;
  isGameOver: boolean;
  disabled?: boolean;
  onSquareClick: (square: Square) => void;
  annotations?: BoardAnnotations;
  onAnnotationsChange?: (next: BoardAnnotations) => void;
  annotationColor?: AnnotationColor;
  allowAnnotations?: boolean;
}

const PIECE_LABELS = {
  k: 'king',
  q: 'queen',
  r: 'rook',
  b: 'bishop',
  n: 'knight',
  p: 'pawn',
} as const;

const HIGHLIGHT_RGBA: Record<AnnotationColor, string> = {
  green: 'rgba(21, 128, 61, 0.36)',
  amber: 'rgba(180, 83, 9, 0.36)',
  red: 'rgba(185, 28, 28, 0.38)',
  blue: 'rgba(29, 78, 216, 0.34)',
};

const ARROW_HEX: Record<AnnotationColor, string> = {
  green: '#15803D',
  amber: '#B45309',
  red: '#B91C1C',
  blue: '#1D4ED8',
};

function computeArrowLine(
  from: Square,
  to: Square,
  orientation: Color
): { x1: number; y1: number; x2: number; y2: number } {
  const start = squareCenterPercent(from, orientation);
  const end = squareCenterPercent(to, orientation);
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const len = Math.hypot(dx, dy) || 1;
  const startOffset = 2.0;
  const endOffset = 2.6;
  return {
    x1: start.x + (dx / len) * startOffset,
    y1: start.y + (dy / len) * startOffset,
    x2: end.x - (dx / len) * endOffset,
    y2: end.y - (dy / len) * endOffset,
  };
}

export function ChessBoard({
  board,
  orientation = 'w',
  selectedSquare,
  legalTargets,
  lastMove,
  checkSquare,
  isGameOver,
  disabled = false,
  onSquareClick,
  annotations: controlledAnnotations,
  onAnnotationsChange,
  annotationColor = 'green',
  allowAnnotations = true,
}: ChessBoardProps) {
  const [internalAnnotations, setInternalAnnotations] = useState<BoardAnnotations>(
    emptyAnnotations
  );
  const annotations = controlledAnnotations ?? internalAnnotations;

  const updateAnnotations = useCallback(
    (next: BoardAnnotations) => {
      if (onAnnotationsChange) {
        onAnnotationsChange(next);
      } else {
        setInternalAnnotations(next);
      }
    },
    [onAnnotationsChange]
  );

  const gridRef = useRef<HTMLDivElement | null>(null);
  const annotStartRef = useRef<Square | null>(null);
  const [previewArrow, setPreviewArrow] = useState<{
    from: Square;
    to: Square;
  } | null>(null);

  const leftDragStartRef = useRef<Square | null>(null);
  const suppressNextClickRef = useRef(false);

  const touchTimerRef = useRef<number | null>(null);
  const touchAnnotatingRef = useRef(false);

  useEffect(() => {
    return () => {
      if (touchTimerRef.current !== null) {
        window.clearTimeout(touchTimerRef.current);
      }
    };
  }, []);

  const getSquareFromPointer = useCallback(
    (clientX: number, clientY: number): Square | null => {
      const el = gridRef.current;
      if (!el) return null;
      return pointToSquare(clientX, clientY, el.getBoundingClientRect(), orientation);
    },
    [orientation]
  );

  const finishAnnotation = useCallback(
    (startSq: Square, endSq: Square | null) => {
      setPreviewArrow(null);
      annotStartRef.current = null;
      if (!endSq) return;

      if (startSq === endSq) {
        updateAnnotations(toggleHighlight(annotations, startSq, annotationColor));
      } else {
        updateAnnotations(toggleArrow(annotations, startSq, endSq, annotationColor));
      }
    },
    [annotationColor, annotations, updateAnnotations]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const sq = getSquareFromPointer(e.clientX, e.clientY);
      if (!sq) return;

      if (allowAnnotations && e.button === 2) {
        e.preventDefault();
        annotStartRef.current = sq;
        setPreviewArrow(null);
        return;
      }

      if (allowAnnotations && e.pointerType === 'touch') {
        const startSq = sq;
        touchAnnotatingRef.current = false;
        if (touchTimerRef.current !== null) {
          window.clearTimeout(touchTimerRef.current);
        }
        touchTimerRef.current = window.setTimeout(() => {
          touchAnnotatingRef.current = true;
          annotStartRef.current = startSq;
          suppressNextClickRef.current = true;
        }, 420);
        return;
      }

      if (e.button === 0 && !isGameOver && !disabled) {
        leftDragStartRef.current = sq;
      }
    },
    [allowAnnotations, disabled, getSquareFromPointer, isGameOver]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (annotStartRef.current) {
        const currentSq = getSquareFromPointer(e.clientX, e.clientY);
        if (currentSq && currentSq !== annotStartRef.current) {
          setPreviewArrow({ from: annotStartRef.current, to: currentSq });
        } else {
          setPreviewArrow(null);
        }
        return;
      }

      if (e.pointerType === 'touch' && touchTimerRef.current !== null) {
        const currentSq = getSquareFromPointer(e.clientX, e.clientY);
        if (!currentSq) {
          window.clearTimeout(touchTimerRef.current);
          touchTimerRef.current = null;
        }
      }
    },
    [getSquareFromPointer]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (touchTimerRef.current !== null) {
        window.clearTimeout(touchTimerRef.current);
        touchTimerRef.current = null;
      }

      if (allowAnnotations && (e.button === 2 || touchAnnotatingRef.current)) {
        const startSq = annotStartRef.current;
        touchAnnotatingRef.current = false;
        if (startSq) {
          const endSq = getSquareFromPointer(e.clientX, e.clientY);
          finishAnnotation(startSq, endSq);
        }
        return;
      }

      if (e.button === 0 && leftDragStartRef.current) {
        const startSq = leftDragStartRef.current;
        leftDragStartRef.current = null;
        const endSq = getSquareFromPointer(e.clientX, e.clientY);

        if (endSq && endSq !== startSq && !isGameOver && !disabled) {
          suppressNextClickRef.current = true;
          if (selectedSquare !== startSq) {
            onSquareClick(startSq);
          }
          onSquareClick(endSq);
        }
      }
    },
    [
      allowAnnotations,
      disabled,
      finishAnnotation,
      getSquareFromPointer,
      isGameOver,
      onSquareClick,
      selectedSquare,
    ]
  );

  const handleSquareButtonClick = useCallback(
    (square: Square) => {
      if (suppressNextClickRef.current) {
        suppressNextClickRef.current = false;
        return;
      }
      if (isGameOver || disabled) {
        return;
      }
      onSquareClick(square);
    },
    [disabled, isGameOver, onSquareClick]
  );

  const displayRows =
    orientation === 'w'
      ? board
      : [...board].reverse().map((row) => [...row].reverse());

  const interactionDisabled = isGameOver || disabled;
  const highlightMap = new Map<Square, AnnotationColor>(
    annotations.highlights.map((h) => [h.square, h.color])
  );

  return (
    <div className="w-full max-w-[560px]">
      <div
        ref={gridRef}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className="relative grid aspect-square w-full touch-none select-none grid-cols-8 grid-rows-8 border border-[#C8C3B8] bg-[#EDEAE2]"
        role="grid"
        aria-label="Chessboard"
      >
        {displayRows.map((row, rowIdx) =>
          row.map((cell, colIdx) => {
            const isSelected = selectedSquare === cell.square;
            const isLegalTarget = !interactionDisabled && legalTargets.has(cell.square);
            const isLastMove =
              lastMove !== null &&
              (lastMove.from === cell.square || lastMove.to === cell.square);
            const isInCheck = checkSquare === cell.square;
            const annotHighlight = highlightMap.get(cell.square);

            let bgClass = cell.isLight ? 'bg-[#EDEAE2]' : 'bg-[#B8B0A0]';
            if (isLastMove) {
              bgClass = cell.isLight ? 'bg-[#DFD5B0]' : 'bg-[#A89B73]';
            }
            if (isSelected) {
              bgClass = cell.isLight ? 'bg-[#D6C58D]' : 'bg-[#9E8E5B]';
            }
            if (isInCheck) {
              bgClass = cell.isLight ? 'bg-[#E9B8B8]' : 'bg-[#C47C7C]';
            }

            const coordTextClass = cell.isLight ? 'text-[#7A7467]' : 'text-[#EDEAE2]';
            const rankLabel = colIdx === 0 ? cell.square[1] : null;
            const fileLabel = rowIdx === 7 ? cell.square[0] : null;

            const pieceDescription = cell.piece
              ? `${cell.piece.color === 'w' ? 'white' : 'black'} ${PIECE_LABELS[cell.piece.type]}`
              : 'empty';

            return (
              <button
                key={cell.square}
                type="button"
                onClick={() => handleSquareButtonClick(cell.square)}
                aria-label={`${cell.square}, ${pieceDescription}`}
                className={`relative flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#18181B] ${bgClass} ${
                  interactionDisabled ? 'cursor-default' : 'cursor-pointer'
                }`}
              >
                {annotHighlight && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{ backgroundColor: HIGHLIGHT_RGBA[annotHighlight] }}
                  />
                )}

                {rankLabel && (
                  <span
                    className={`pointer-events-none absolute top-0.5 left-1 z-[1] font-mono text-[10px] leading-none font-medium ${coordTextClass}`}
                  >
                    {rankLabel}
                  </span>
                )}

                {fileLabel && (
                  <span
                    className={`pointer-events-none absolute right-1 bottom-0.5 z-[1] font-mono text-[10px] leading-none font-medium ${coordTextClass}`}
                  >
                    {fileLabel}
                  </span>
                )}

                {cell.piece && (
                  <ChessPiece
                    type={cell.piece.type}
                    color={cell.piece.color}
                    className="relative z-[2] h-[82%] w-[82%]"
                  />
                )}

                {isLegalTarget && !cell.piece && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none relative z-[3] h-[26%] w-[26%] rounded-full bg-[#18181B]/25"
                  />
                )}

                {isLegalTarget && cell.piece && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-1 z-[3] rounded-full border-[3px] border-[#18181B]/30"
                  />
                )}
              </button>
            );
          })
        )}

        <svg
          viewBox="0 0 100 100"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        >
          <defs>
            {ANNOTATION_COLORS.map((c) => (
              <marker
                key={c.id}
                id={`arrow-head-${c.id}`}
                markerWidth="3.5"
                markerHeight="3.5"
                refX="2.3"
                refY="1.75"
                orient="auto"
              >
                <polygon points="0 0, 3.5 1.75, 0 3.5" fill={c.hex} />
              </marker>
            ))}
          </defs>

          {annotations.arrows.map((arrow) => {
            const line = computeArrowLine(arrow.from, arrow.to, orientation);
            return (
              <line
                key={`${arrow.from}-${arrow.to}-${arrow.color}`}
                x1={line.x1}
                y1={line.y1}
                x2={line.x2}
                y2={line.y2}
                stroke={ARROW_HEX[arrow.color]}
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeOpacity="0.82"
                markerEnd={`url(#arrow-head-${arrow.color})`}
              />
            );
          })}

          {previewArrow && (
            <line
              {...computeArrowLine(previewArrow.from, previewArrow.to, orientation)}
              stroke={ARROW_HEX[annotationColor]}
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeOpacity="0.5"
              markerEnd={`url(#arrow-head-${annotationColor})`}
            />
          )}
        </svg>
      </div>
    </div>
  );
}
