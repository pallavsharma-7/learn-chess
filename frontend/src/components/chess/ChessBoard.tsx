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
}

const PIECE_LABELS = {
  k: 'king',
  q: 'queen',
  r: 'rook',
  b: 'bishop',
  n: 'knight',
  p: 'pawn',
} as const;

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
}: ChessBoardProps) {
  const displayRows =
    orientation === 'w'
      ? board
      : [...board].reverse().map((row) => [...row].reverse());

  const interactionDisabled = isGameOver || disabled;

  return (
    <div className="w-full max-w-[560px]">
      <div
        className="grid aspect-square w-full grid-cols-8 grid-rows-8 border border-[#C8C3B8] bg-[#EDEAE2]"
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
                onClick={() => onSquareClick(cell.square)}
                disabled={interactionDisabled}
                aria-label={`${cell.square}, ${pieceDescription}`}
                className={`relative flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#18181B] ${bgClass} ${
                  interactionDisabled ? 'cursor-default' : 'cursor-pointer'
                }`}
              >
                {rankLabel && (
                  <span
                    className={`pointer-events-none absolute top-0.5 left-1 font-mono text-[10px] leading-none font-medium ${coordTextClass}`}
                  >
                    {rankLabel}
                  </span>
                )}

                {fileLabel && (
                  <span
                    className={`pointer-events-none absolute right-1 bottom-0.5 font-mono text-[10px] leading-none font-medium ${coordTextClass}`}
                  >
                    {fileLabel}
                  </span>
                )}

                {cell.piece && (
                  <ChessPiece
                    type={cell.piece.type}
                    color={cell.piece.color}
                    className="h-[82%] w-[82%]"
                  />
                )}

                {isLegalTarget && !cell.piece && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none h-[26%] w-[26%] rounded-full bg-[#18181B]/25"
                  />
                )}

                {isLegalTarget && cell.piece && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-1 rounded-full border-[3px] border-[#18181B]/30"
                  />
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
