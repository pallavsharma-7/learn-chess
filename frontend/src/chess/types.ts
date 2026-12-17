import type { Color, PieceSymbol, Square } from 'chess.js';

export type { Color, PieceSymbol, Square };

export type PromotionPiece = 'q' | 'r' | 'b' | 'n';

export interface BoardPiece {
  type: PieceSymbol;
  color: Color;
}

export interface BoardCell {
  square: Square;
  piece: BoardPiece | null;
  isLight: boolean;
}

export interface MoveRecord {
  moveNumber: number;
  color: Color;
  san: string;
  from: Square;
  to: Square;
}

export interface LastMove {
  from: Square;
  to: Square;
}

export interface PendingPromotion {
  from: Square;
  to: Square;
  color: Color;
}

export type GameOutcome =
  | { state: 'active' }
  | { state: 'checkmate'; winner: Color }
  | { state: 'stalemate' }
  | { state: 'draw_repetition' }
  | { state: 'draw_insufficient' }
  | { state: 'draw_fifty_move' }
  | { state: 'draw' };

export interface ChessSnapshot {
  board: BoardCell[][];
  turn: Color;
  inCheck: boolean;
  checkSquare: Square | null;
  isGameOver: boolean;
  outcome: GameOutcome;
  lastMove: LastMove | null;
  moveHistory: MoveRecord[];
  fen: string;
}

