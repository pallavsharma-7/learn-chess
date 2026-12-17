import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  applyMove,
  applyUciMove,
  createGame,
  getGameSnapshot,
  getLegalTargetsForSquare,
  isPromotionMove,
  resetGame,
  undoLastMove,
} from '../../chess/engine.ts';
import type {
  ChessSnapshot,
  Color,
  PendingPromotion,
  PromotionPiece,
  Square,
} from '../../chess/types.ts';
import {
  createBrowserWorkerTransport,
  SearchCancelledError,
  StockfishClient,
} from '../../engine/stockfishClient.ts';
import type { DifficultyPreset, EngineStatus, GameMode } from '../../engine/types.ts';
import { ChessBoard } from './ChessBoard.tsx';
import { GamePanel } from './GamePanel.tsx';
import { PromotionModal } from './PromotionModal.tsx';

export function ChessWorkspace() {
  const gameRef = useRef(createGame());
  const engineRef = useRef<StockfishClient | null>(null);

  const [snapshot, setSnapshot] = useState<ChessSnapshot>(() =>
    getGameSnapshot(gameRef.current)
  );
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(null);

  const [gameMode, setGameMode] = useState<GameMode>('ai');
  const [playerColor, setPlayerColor] = useState<Color>('w');
  const [difficulty, setDifficulty] = useState<DifficultyPreset>('intermediate');
  const [engineStatus, setEngineStatus] = useState<EngineStatus>('idle');
  const [engineError, setEngineError] = useState<string | null>(null);

  const syncSnapshot = useCallback(() => {
    setSnapshot(getGameSnapshot(gameRef.current));
  }, []);

  useEffect(() => {
    const client = new StockfishClient(createBrowserWorkerTransport());
    engineRef.current = client;
    setEngineStatus('initializing');
    setEngineError(null);

    let active = true;
    client
      .init()
      .then(() => {
        if (active) {
          setEngineStatus('ready');
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setEngineStatus('error');
          setEngineError(err instanceof Error ? err.message : 'Failed to initialize Stockfish');
        }
      });

    return () => {
      active = false;
      client.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (gameMode !== 'ai' || snapshot.isGameOver || snapshot.turn === playerColor) {
      return;
    }

    const client = engineRef.current;
    if (!client) {
      return;
    }

    let cancelled = false;
    setEngineStatus('thinking');
    setEngineError(null);

    client
      .getBestMove(snapshot.fen, difficulty)
      .then((uciMove) => {
        if (cancelled) {
          return;
        }
        const applied = applyUciMove(gameRef.current, uciMove);
        if (!applied) {
          setEngineStatus('error');
          setEngineError(`Engine returned an illegal move: ${uciMove}`);
          return;
        }
        setEngineStatus('ready');
        syncSnapshot();
      })
      .catch((err: unknown) => {
        if (cancelled || err instanceof SearchCancelledError) {
          return;
        }
        setEngineStatus('error');
        setEngineError(err instanceof Error ? err.message : 'Engine calculation failed');
      });

    return () => {
      cancelled = true;
      client.stop();
    };
  }, [difficulty, gameMode, playerColor, snapshot.fen, snapshot.isGameOver, snapshot.turn, syncSnapshot]);

  const isBoardDisabled =
    snapshot.isGameOver ||
    (gameMode === 'ai' && (snapshot.turn !== playerColor || engineStatus === 'thinking'));

  const legalTargets = useMemo(() => {
    if (!selectedSquare || isBoardDisabled) {
      return new Set<Square>();
    }
    return new Set(getLegalTargetsForSquare(gameRef.current, selectedSquare));
  }, [isBoardDisabled, selectedSquare, snapshot.fen]);

  const handleSquareClick = useCallback(
    (square: Square) => {
      const game = gameRef.current;
      if (isBoardDisabled || pendingPromotion) {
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
    [isBoardDisabled, legalTargets, pendingPromotion, selectedSquare, snapshot.turn, syncSnapshot]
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

  const resetBoardAndEngine = useCallback(() => {
    engineRef.current?.stop();
    resetGame(gameRef.current);
    setPendingPromotion(null);
    setSelectedSquare(null);
    setEngineError(null);
    if (engineStatus === 'thinking' || engineStatus === 'error') {
      setEngineStatus('ready');
    }
    syncSnapshot();
    void engineRef.current?.newGame().catch(() => {
      // Initialization errors are surfaced via engineError
    });
  }, [engineStatus, syncSnapshot]);

  const handleModeChange = useCallback(
    (nextMode: GameMode) => {
      if (nextMode === gameMode) {
        return;
      }
      setGameMode(nextMode);
      resetBoardAndEngine();
    },
    [gameMode, resetBoardAndEngine]
  );

  const handlePlayerColorChange = useCallback(
    (nextColor: Color) => {
      if (nextColor === playerColor) {
        return;
      }
      setPlayerColor(nextColor);
      resetBoardAndEngine();
    },
    [playerColor, resetBoardAndEngine]
  );

  const handleDifficultyChange = useCallback((nextDifficulty: DifficultyPreset) => {
    setDifficulty(nextDifficulty);
  }, []);

  const canUndo = useMemo(() => {
    if (gameMode === 'local') {
      return snapshot.moveHistory.length > 0;
    }
    if (engineStatus === 'thinking') {
      return false;
    }
    if (snapshot.isGameOver && snapshot.turn !== playerColor) {
      return snapshot.moveHistory.length >= 1;
    }
    return snapshot.turn === playerColor && snapshot.moveHistory.length >= 2;
  }, [engineStatus, gameMode, playerColor, snapshot.isGameOver, snapshot.moveHistory.length, snapshot.turn]);

  const handleUndo = useCallback(() => {
    if (!canUndo) {
      return;
    }

    if (gameMode === 'local') {
      if (undoLastMove(gameRef.current)) {
        setPendingPromotion(null);
        setSelectedSquare(null);
        syncSnapshot();
      }
      return;
    }

    const pliesToUndo = snapshot.isGameOver && snapshot.turn !== playerColor ? 1 : 2;
    let undoneAny = false;
    for (let i = 0; i < pliesToUndo; i++) {
      if (undoLastMove(gameRef.current)) {
        undoneAny = true;
      }
    }
    if (undoneAny) {
      setPendingPromotion(null);
      setSelectedSquare(null);
      syncSnapshot();
    }
  }, [canUndo, gameMode, playerColor, snapshot.isGameOver, snapshot.turn, syncSnapshot]);

  return (
    <div className="flex flex-col items-center gap-6 lg:flex-row lg:items-start lg:justify-center">
      <ChessBoard
        board={snapshot.board}
        orientation={gameMode === 'ai' ? playerColor : 'w'}
        selectedSquare={selectedSquare}
        legalTargets={legalTargets}
        lastMove={snapshot.lastMove}
        checkSquare={snapshot.checkSquare}
        isGameOver={snapshot.isGameOver}
        disabled={isBoardDisabled}
        onSquareClick={handleSquareClick}
      />

      <GamePanel
        turn={snapshot.turn}
        inCheck={snapshot.inCheck}
        isGameOver={snapshot.isGameOver}
        outcome={snapshot.outcome}
        moveHistory={snapshot.moveHistory}
        canUndo={canUndo}
        gameMode={gameMode}
        playerColor={playerColor}
        difficulty={difficulty}
        engineStatus={engineStatus}
        engineError={engineError}
        onModeChange={handleModeChange}
        onPlayerColorChange={handlePlayerColorChange}
        onDifficultyChange={handleDifficultyChange}
        onNewGame={resetBoardAndEngine}
        onUndo={handleUndo}
        onRestart={resetBoardAndEngine}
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
