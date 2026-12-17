import { useEffect, useRef } from 'react';
import type { Color, GameOutcome, MoveRecord } from '../../chess/types.ts';
import {
  DIFFICULTY_PRESETS,
  type DifficultyPreset,
  type EngineStatus,
  type GameMode,
} from '../../engine/types.ts';

interface GamePanelProps {
  turn: Color;
  inCheck: boolean;
  isGameOver: boolean;
  outcome: GameOutcome;
  moveHistory: MoveRecord[];
  canUndo: boolean;
  gameMode: GameMode;
  playerColor: Color;
  difficulty: DifficultyPreset;
  engineStatus: EngineStatus;
  engineError: string | null;
  onModeChange: (mode: GameMode) => void;
  onPlayerColorChange: (color: Color) => void;
  onDifficultyChange: (difficulty: DifficultyPreset) => void;
  onNewGame: () => void;
  onUndo: () => void;
  onRestart: () => void;
}

interface MovePair {
  moveNumber: number;
  white?: string;
  black?: string;
}

function groupMovePairs(moves: MoveRecord[]): MovePair[] {
  const pairs: MovePair[] = [];
  for (const move of moves) {
    if (move.color === 'w') {
      pairs.push({ moveNumber: move.moveNumber, white: move.san });
    } else {
      const last = pairs[pairs.length - 1];
      if (last && last.moveNumber === move.moveNumber) {
        last.black = move.san;
      } else {
        pairs.push({ moveNumber: move.moveNumber, black: move.san });
      }
    }
  }
  return pairs;
}

function formatOutcomeMessage(outcome: GameOutcome): string | null {
  switch (outcome.state) {
    case 'active':
      return null;
    case 'checkmate':
      return `Checkmate — ${outcome.winner === 'w' ? 'White' : 'Black'} wins`;
    case 'stalemate':
      return 'Draw by stalemate';
    case 'draw_repetition':
      return 'Draw by threefold repetition';
    case 'draw_insufficient':
      return 'Draw by insufficient material';
    case 'draw_fifty_move':
      return 'Draw by fifty-move rule';
    case 'draw':
      return 'Game drawn';
  }
}

export function GamePanel({
  turn,
  inCheck,
  isGameOver,
  outcome,
  moveHistory,
  canUndo,
  gameMode,
  playerColor,
  difficulty,
  engineStatus,
  engineError,
  onModeChange,
  onPlayerColorChange,
  onDifficultyChange,
  onNewGame,
  onUndo,
  onRestart,
}: GamePanelProps) {
  const historyEndRef = useRef<HTMLDivElement | null>(null);
  const movePairs = groupMovePairs(moveHistory);
  const outcomeMessage = formatOutcomeMessage(outcome);
  const isAiThinking = gameMode === 'ai' && engineStatus === 'thinking';

  useEffect(() => {
    historyEndRef.current?.scrollIntoView({ block: 'nearest' });
  }, [moveHistory.length]);

  return (
    <aside className="flex w-full flex-col border border-[#E4E2DC] bg-[#FFFFFF] lg:w-80">
      <div className="border-b border-[#E4E2DC] px-5 py-4">
        <div className="grid grid-cols-2 border border-[#D4D4D8] bg-[#FAF9F6] p-0.5">
          <button
            type="button"
            onClick={() => onModeChange('ai')}
            className={`py-1.5 text-xs font-medium ${
              gameMode === 'ai'
                ? 'bg-[#18181B] text-[#FAF9F6]'
                : 'text-[#52525B] hover:text-[#18181B]'
            }`}
          >
            Play vs AI
          </button>
          <button
            type="button"
            onClick={() => onModeChange('local')}
            className={`py-1.5 text-xs font-medium ${
              gameMode === 'local'
                ? 'bg-[#18181B] text-[#FAF9F6]'
                : 'text-[#52525B] hover:text-[#18181B]'
            }`}
          >
            Pass &amp; Play
          </button>
        </div>

        {gameMode === 'ai' && (
          <div className="mt-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#52525B]">Play as</span>
              <div className="grid grid-cols-2 border border-[#D4D4D8] bg-[#FAF9F6] p-0.5">
                <button
                  type="button"
                  onClick={() => onPlayerColorChange('w')}
                  className={`px-3 py-1 text-xs font-medium ${
                    playerColor === 'w'
                      ? 'bg-[#18181B] text-[#FAF9F6]'
                      : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  White
                </button>
                <button
                  type="button"
                  onClick={() => onPlayerColorChange('b')}
                  className={`px-3 py-1 text-xs font-medium ${
                    playerColor === 'b'
                      ? 'bg-[#18181B] text-[#FAF9F6]'
                      : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  Black
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="difficulty-select"
                className="text-xs font-medium text-[#52525B]"
              >
                Difficulty
              </label>
              <select
                id="difficulty-select"
                value={difficulty}
                onChange={(e) => onDifficultyChange(e.target.value as DifficultyPreset)}
                className="border border-[#D4D4D8] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#18181B] focus:border-[#18181B] focus:outline-none"
              >
                {DIFFICULTY_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={onNewGame}
              className="w-full border border-[#18181B] bg-[#18181B] py-1.5 text-xs font-medium text-[#FAF9F6] hover:bg-[#27272A]"
            >
              New Game
            </button>
          </div>
        )}
      </div>

      <div className="border-b border-[#E4E2DC] px-5 py-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className={`h-3.5 w-3.5 border border-[#18181B] ${
                turn === 'w' ? 'bg-[#FAF9F6]' : 'bg-[#18181B]'
              }`}
            />
            <span className="text-sm font-semibold text-[#18181B]">
              {isGameOver
                ? 'Game Over'
                : isAiThinking
                  ? 'Stockfish is thinking...'
                  : `${turn === 'w' ? 'White' : 'Black'} to move`}
            </span>
          </div>

          {!isGameOver && inCheck && (
            <span className="border border-[#991B1B]/30 bg-[#FEF2F2] px-2 py-0.5 text-[11px] font-medium text-[#991B1B]">
              Check
            </span>
          )}
        </div>

        {gameMode === 'ai' && engineStatus === 'initializing' && !isGameOver && (
          <p className="mt-2 text-xs text-[#71717A]">
            Initializing Stockfish engine...
          </p>
        )}

        {engineError && (
          <div
            role="alert"
            className="mt-2 border border-[#991B1B]/30 bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]"
          >
            Engine error: {engineError}
          </div>
        )}

        {outcomeMessage && (
          <div
            role="status"
            className="mt-3 border border-[#D4D0C5] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#18181B]"
          >
            {outcomeMessage}
          </div>
        )}
      </div>

      <div className="flex gap-2 border-b border-[#E4E2DC] px-5 py-3">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo || isAiThinking}
          className="flex-1 border border-[#D4D4D8] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5] disabled:cursor-not-allowed disabled:opacity-45"
        >
          Undo
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="flex-1 border border-[#D4D4D8] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5]"
        >
          Restart
        </button>
      </div>

      <div className="flex flex-1 flex-col">
        <div className="border-b border-[#E4E2DC] px-5 py-2.5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
            Move History
          </h2>
        </div>

        <div className="h-56 overflow-y-auto px-5 py-3 lg:h-[300px]">
          {movePairs.length === 0 ? (
            <p className="text-xs text-[#71717A]">
              {gameMode === 'ai' && playerColor === 'b'
                ? 'Stockfish will open for White.'
                : 'No moves played yet. Select a white piece to begin.'}
            </p>
          ) : (
            <ol className="space-y-1 font-mono text-xs">
              {movePairs.map((pair) => (
                <li
                  key={pair.moveNumber}
                  className="grid grid-cols-[2.25rem_1fr_1fr] items-center gap-2 py-0.5 text-[#18181B]"
                >
                  <span className="text-[#71717A]">{pair.moveNumber}.</span>
                  <span className="font-medium">{pair.white ?? ''}</span>
                  <span className="font-medium">{pair.black ?? ''}</span>
                </li>
              ))}
            </ol>
          )}
          <div ref={historyEndRef} />
        </div>
      </div>
    </aside>
  );
}
