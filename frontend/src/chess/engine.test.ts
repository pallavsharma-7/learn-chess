import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyMove,
  applyUciMove,
  createGame,
  getGameSnapshot,
  getLegalTargetsForSquare,
  isPromotionMove,
  resetGame,
  undoLastMove,
} from './engine.ts';

test('initializes standard 8x8 board with 32 pieces and white to move', () => {
  const game = createGame();
  const snapshot = getGameSnapshot(game);

  const pieceCount = snapshot.board.flat().filter((cell) => cell.piece !== null).length;
  assert.equal(pieceCount, 32);
  assert.equal(snapshot.turn, 'w');
  assert.equal(snapshot.isGameOver, false);
  assert.equal(snapshot.outcome.state, 'active');
  assert.equal(snapshot.lastMove, null);
  assert.equal(snapshot.moveHistory.length, 0);
});

test('supports normal moves and rejects illegal moves', () => {
  const game = createGame();

  const legalFromE2 = getLegalTargetsForSquare(game, 'e2');
  assert.deepEqual(legalFromE2.sort(), ['e3', 'e4']);

  assert.equal(applyMove(game, 'e2', 'e5'), false);
  assert.equal(applyMove(game, 'e2', 'e4'), true);

  const snapshot = getGameSnapshot(game);
  assert.equal(snapshot.turn, 'b');
  assert.deepEqual(snapshot.lastMove, { from: 'e2', to: 'e4' });
  assert.equal(snapshot.moveHistory[0]?.san, 'e4');
});

test('supports captures', () => {
  const game = createGame();
  assert.equal(applyMove(game, 'e2', 'e4'), true);
  assert.equal(applyMove(game, 'd7', 'd5'), true);
  assert.equal(applyMove(game, 'e4', 'd5'), true);

  const snapshot = getGameSnapshot(game);
  assert.equal(snapshot.moveHistory[2]?.san, 'exd5');
  const pieceCount = snapshot.board.flat().filter((cell) => cell.piece !== null).length;
  assert.equal(pieceCount, 31);
});

test('supports kingside and queenside castling', () => {
  const kingsideGame = createGame('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1');
  assert.equal(getLegalTargetsForSquare(kingsideGame, 'e1').includes('g1'), true);
  assert.equal(applyMove(kingsideGame, 'e1', 'g1'), true);
  assert.equal(getGameSnapshot(kingsideGame).moveHistory[0]?.san, 'O-O');

  const queensideGame = createGame('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1');
  assert.equal(getLegalTargetsForSquare(queensideGame, 'e1').includes('c1'), true);
  assert.equal(applyMove(queensideGame, 'e1', 'c1'), true);
  assert.equal(getGameSnapshot(queensideGame).moveHistory[0]?.san, 'O-O-O');
});

test('supports en passant capture', () => {
  const game = createGame();
  assert.equal(applyMove(game, 'e2', 'e4'), true);
  assert.equal(applyMove(game, 'a7', 'a6'), true);
  assert.equal(applyMove(game, 'e4', 'e5'), true);
  assert.equal(applyMove(game, 'd7', 'd5'), true);

  assert.equal(getLegalTargetsForSquare(game, 'e5').includes('d6'), true);
  assert.equal(applyMove(game, 'e5', 'd6'), true);

  const snapshot = getGameSnapshot(game);
  assert.equal(snapshot.moveHistory[4]?.san, 'exd6');
  const d5Cell = snapshot.board.flat().find((cell) => cell.square === 'd5');
  assert.equal(d5Cell?.piece, null);
});

test('supports pawn promotion with piece selection', () => {
  const game = createGame('8/P1k5/8/8/8/8/8/4K3 w - - 0 1');

  assert.equal(isPromotionMove(game, 'a7', 'a8'), true);
  assert.equal(isPromotionMove(game, 'e1', 'e2'), false);
  assert.equal(applyMove(game, 'a7', 'a8', 'n'), true);

  const snapshot = getGameSnapshot(game);
  const a8Cell = snapshot.board.flat().find((cell) => cell.square === 'a8');
  assert.deepEqual(a8Cell?.piece, { type: 'n', color: 'w' });
  assert.equal(snapshot.moveHistory[0]?.san, 'a8=N+');
  assert.equal(snapshot.inCheck, true);
  assert.equal(snapshot.checkSquare, 'c7');
});

test('detects checkmate and prevents moves after game over', () => {
  const game = createGame();
  assert.equal(applyMove(game, 'f2', 'f3'), true);
  assert.equal(applyMove(game, 'e7', 'e5'), true);
  assert.equal(applyMove(game, 'g2', 'g4'), true);
  assert.equal(applyMove(game, 'd8', 'h4'), true);

  const snapshot = getGameSnapshot(game);
  assert.equal(snapshot.isGameOver, true);
  assert.deepEqual(snapshot.outcome, { state: 'checkmate', winner: 'b' });
  assert.equal(snapshot.inCheck, true);
  assert.equal(snapshot.checkSquare, 'e1');

  assert.deepEqual(getLegalTargetsForSquare(game, 'e2'), []);
  assert.equal(applyMove(game, 'e2', 'e4'), false);
});

test('detects stalemate', () => {
  const game = createGame('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');
  const snapshot = getGameSnapshot(game);

  assert.equal(snapshot.isGameOver, true);
  assert.equal(snapshot.inCheck, false);
  assert.deepEqual(snapshot.outcome, { state: 'stalemate' });
});

test('detects draw by insufficient material and threefold repetition', () => {
  const insufficient = createGame('4k3/8/8/8/8/8/8/4K3 w - - 0 1');
  assert.deepEqual(getGameSnapshot(insufficient).outcome, { state: 'draw_insufficient' });

  const repetition = createGame();
  for (let i = 0; i < 2; i++) {
    assert.equal(applyMove(repetition, 'g1', 'f3'), true);
    assert.equal(applyMove(repetition, 'g8', 'f6'), true);
    assert.equal(applyMove(repetition, 'f3', 'g1'), true);
    assert.equal(applyMove(repetition, 'f6', 'g8'), true);
  }
  const repSnapshot = getGameSnapshot(repetition);
  assert.equal(repSnapshot.isGameOver, true);
  assert.deepEqual(repSnapshot.outcome, { state: 'draw_repetition' });
});

test('supports undo and restart', () => {
  const game = createGame();
  assert.equal(applyMove(game, 'e2', 'e4'), true);
  assert.equal(applyMove(game, 'e7', 'e5'), true);

  assert.equal(undoLastMove(game), true);
  let snapshot = getGameSnapshot(game);
  assert.equal(snapshot.turn, 'b');
  assert.equal(snapshot.moveHistory.length, 1);

  resetGame(game);
  snapshot = getGameSnapshot(game);
  assert.equal(snapshot.turn, 'w');
  assert.equal(snapshot.moveHistory.length, 0);
  assert.equal(snapshot.lastMove, null);
});

test('applyUciMove validates and applies UCI moves including promotion', () => {
  const game = createGame('8/P1k5/8/8/8/8/8/4K3 w - - 0 1');
  assert.equal(applyUciMove(game, 'invalid'), false);
  assert.equal(applyUciMove(game, 'a7a8x'), false);
  assert.equal(applyUciMove(game, 'a7a8q'), true);

  const snapshot = getGameSnapshot(game);
  const a8Cell = snapshot.board.flat().find((cell) => cell.square === 'a8');
  assert.deepEqual(a8Cell?.piece, { type: 'q', color: 'w' });
});
