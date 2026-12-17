import { useCallback, useMemo, useRef, useState } from 'react';
import {
  applyMove,
  createGame,
  getGameSnapshot,
  getLegalTargetsForSquare,
  isPromotionMove,
  resetGame,
  undoLastMove,
} from '../../chess/engine.ts';
import type {
  ChessSnapshot,
  PendingPromotion,
  PromotionPiece,
  Square,
} from '../../chess/types.ts';
import { ChessBoard } from './ChessBoard.tsx';
import { GamePanel } from './GamePanel.tsx';
import { PromotionModal } from './PromotionModal.tsx';

export function ChessWorkspace() {
  const gameRef = useRef(createGame());
  const [snapshot, setSnapshot] = useState<ChessSnapshot>(() =>
    getGameSnapshot(gameRef.current)
  );
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(null);

  const legalTargets = useMemo(() => {
    if (!selectedSquare || snapshot.isGameOver) {
      return new Set<Square>();
    }
    return new Set(getLegalTargetsForSquare(gameRef.current, selectedSquare));
  }, [selectedSquare, snapshot.fen, snapshot.isGameOver]);

  const syncSnapshot = useCallback(() => {
    setSnapshot(getGameSnapshot(gameRef.current));
  }, []);

  const handleSquareClick = useCallback(
    (square: Square) => {
      const game = gameRef.current;
      if (snapshot.isGameOver || pendingPromotion) {
        return;
      }

      const clickedPiece = game.get(square);

      if (selectedSquare === null) {
        if (clickedPiece && clickedPiece.color === snapshot.turn) {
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
            color: snapshot.turn,
          });
          return;
        }

        if (applyMove(game, selectedSquare, square)) {
          setSelectedSquare(null);
          syncSnapshot();
        }
        return;
      }

      if (clickedPiece && clickedPiece.color === snapshot.turn) {
        setSelectedSquare(square);
      } else {
        setSelectedSquare(null);
      }
    },
    [legalTargets, pendingPromotion, selectedSquare, snapshot.isGameOver, snapshot.turn, syncSnapshot]
  );

  const handlePromotionSelect = useCallback(
    (piece: PromotionPiece) => {
      if (!pendingPromotion) {
        return;
      }
      const { from, to } = pendingPromotion;
      if (applyMove(gameRef.current, from, to, piece)) {
        setPendingPromotion(null);
        setSelectedSquare(null);
        syncSnapshot();
      }
    },
    [pendingPromotion, syncSnapshot]
  );

  const handlePromotionCancel = useCallback(() => {
    setPendingPromotion(null);
    setSelectedSquare(null);
  }, []);

  const handleUndo = useCallback(() => {
    if (undoLastMove(gameRef.current)) {
      setPendingPromotion(null);
      setSelectedSquare(null);
      syncSnapshot();
    }
  }, [syncSnapshot]);

  const handleRestart = useCallback(() => {
    resetGame(gameRef.current);
    setPendingPromotion(null);
    setSelectedSquare(null);
    syncSnapshot();
  }, [syncSnapshot]);

  return (
    <div className="flex flex-col items-center gap-6 lg:flex-row lg:items-start lg:justify-center">
      <ChessBoard
        board={snapshot.board}
        selectedSquare={selectedSquare}
        legalTargets={legalTargets}
        lastMove={snapshot.lastMove}
        checkSquare={snapshot.checkSquare}
        isGameOver={snapshot.isGameOver}
        onSquareClick={handleSquareClick}
      />

      <GamePanel
        turn={snapshot.turn}
        inCheck={snapshot.inCheck}
        isGameOver={snapshot.isGameOver}
        outcome={snapshot.outcome}
        moveHistory={snapshot.moveHistory}
        onUndo={handleUndo}
        onRestart={handleRestart}
      />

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

