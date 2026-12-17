import { Chess } from 'chess.js';
import type {
  BoardCell,
  ChessSnapshot,
  Color,
  GameOutcome,
  LastMove,
  MoveRecord,
  PromotionPiece,
  Square,
} from './types.ts';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'] as const;

export function createGame(fen?: string): Chess {
  return fen ? new Chess(fen) : new Chess();
}

function resolveOutcome(game: Chess): GameOutcome {
  if (!game.isGameOver()) {
    return { state: 'active' };
  }
  if (game.isCheckmate()) {
    const winner: Color = game.turn() === 'w' ? 'b' : 'w';
    return { state: 'checkmate', winner };
  }
  if (game.isStalemate()) {
    return { state: 'stalemate' };
  }
  if (game.isThreefoldRepetition()) {
    return { state: 'draw_repetition' };
  }
  if (game.isInsufficientMaterial()) {
    return { state: 'draw_insufficient' };
  }
  if (game.isDrawByFiftyMoves()) {
    return { state: 'draw_fifty_move' };
  }
  return { state: 'draw' };
}

function findKingSquare(game: Chess, color: Color): Square | null {
  const board = game.board();
  for (let row = 0; row < 8; row++) {
    const rankRow = board[row];
    if (!rankRow) continue;
    for (let col = 0; col < 8; col++) {
      const piece = rankRow[col];
      if (piece && piece.type === 'k' && piece.color === color) {
        return piece.square;
      }
    }
  }
  return null;
}

export function getGameSnapshot(game: Chess): ChessSnapshot {
  const rawBoard = game.board();
  const board: BoardCell[][] = [];

  for (let rowIdx = 0; rowIdx < 8; rowIdx++) {
    const rank = RANKS[rowIdx]!;
    const rawRow = rawBoard[rowIdx];
    const rowCells: BoardCell[] = [];

    for (let colIdx = 0; colIdx < 8; colIdx++) {
      const file = FILES[colIdx]!;
      const square = `${file}${rank}` as Square;
      const rawPiece = rawRow?.[colIdx] ?? null;
      const isLight = (rowIdx + colIdx) % 2 === 0;

      rowCells.push({
        square,
        piece: rawPiece ? { type: rawPiece.type, color: rawPiece.color } : null,
        isLight,
      });
    }

    board.push(rowCells);
  }

  const verboseHistory = game.history({ verbose: true });
  const moveHistory: MoveRecord[] = verboseHistory.map((move, index) => ({
    moveNumber: Math.floor(index / 2) + 1,
    color: move.color,
    san: move.san,
    from: move.from,
    to: move.to,
  }));

  const lastVerbose = verboseHistory[verboseHistory.length - 1];
  const lastMove: LastMove | null = lastVerbose
    ? { from: lastVerbose.from, to: lastVerbose.to }
    : null;

  const turn = game.turn();
  const inCheck = game.inCheck();
  const checkSquare = inCheck ? findKingSquare(game, turn) : null;

  return {
    board,
    turn,
    inCheck,
    checkSquare,
    isGameOver: game.isGameOver(),
    outcome: resolveOutcome(game),
    lastMove,
    moveHistory,
    fen: game.fen(),
  };
}

export function getLegalTargetsForSquare(game: Chess, square: Square): Square[] {
  if (game.isGameOver()) {
    return [];
  }
  const moves = game.moves({ square, verbose: true });
  const uniqueTargets = new Set<Square>();
  for (const move of moves) {
    uniqueTargets.add(move.to);
  }
  return Array.from(uniqueTargets);
}

export function isPromotionMove(game: Chess, from: Square, to: Square): boolean {
  if (game.isGameOver()) {
    return false;
  }
  const moves = game.moves({ square: from, verbose: true });
  return moves.some((move) => move.to === to && Boolean(move.promotion));
}

export function applyMove(
  game: Chess,
  from: Square,
  to: Square,
  promotion?: PromotionPiece
): boolean {
  if (game.isGameOver()) {
    return false;
  }
  try {
    const result = game.move({ from, to, promotion });
    return Boolean(result);
  } catch {
    return false;
  }
}

export function applyUciMove(game: Chess, uciMove: string): boolean {
  const trimmed = uciMove.trim();
  if (trimmed.length < 4 || trimmed.length > 5) {
    return false;
  }
  const from = trimmed.slice(0, 2) as Square;
  const to = trimmed.slice(2, 4) as Square;
  const rawPromo = trimmed.length === 5 ? trimmed[4] : undefined;
  const promotion =
    rawPromo === 'q' || rawPromo === 'r' || rawPromo === 'b' || rawPromo === 'n'
      ? rawPromo
      : undefined;

  if (trimmed.length === 5 && !promotion) {
    return false;
  }

  return applyMove(game, from, to, promotion);
}

export function undoLastMove(game: Chess): boolean {
  const undone = game.undo();
  return undone !== null;
}

export function resetGame(game: Chess): void {
  game.reset();
}

