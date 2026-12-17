import type { Color, PromotionPiece } from '../../chess/types.ts';
import { ChessPiece } from './ChessPiece.tsx';

interface PromotionModalProps {
  color: Color;
  onSelect: (piece: PromotionPiece) => void;
  onCancel: () => void;
}

const PROMOTION_OPTIONS: ReadonlyArray<{ piece: PromotionPiece; label: string }> = [
  { piece: 'q', label: 'Queen' },
  { piece: 'r', label: 'Rook' },
  { piece: 'b', label: 'Bishop' },
  { piece: 'n', label: 'Knight' },
];

export function PromotionModal({ color, onSelect, onCancel }: PromotionModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="promotion-dialog-title"
    >
      <div className="w-full max-w-xs border border-[#D4D0C5] bg-[#FFFFFF] p-5">
        <h2
          id="promotion-dialog-title"
          className="text-sm font-semibold text-[#18181B]"
        >
          Promote Pawn
        </h2>
        <p className="mt-1 text-xs text-[#71717A]">
          Select a piece to complete the promotion.
        </p>

        <div className="mt-4 grid grid-cols-4 gap-2">
          {PROMOTION_OPTIONS.map((option) => (
            <button
              key={option.piece}
              type="button"
              onClick={() => onSelect(option.piece)}
              className="flex flex-col items-center gap-1.5 border border-[#E4E2DC] bg-[#FAF9F6] p-2.5 hover:border-[#18181B] hover:bg-[#F1EFEA] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B]"
              aria-label={`Promote to ${option.label}`}
            >
              <ChessPiece type={option.piece} color={color} className="h-10 w-10" />
              <span className="text-[11px] font-medium text-[#18181B]">{option.label}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="mt-4 w-full border border-[#D4D4D8] bg-[#FFFFFF] py-1.5 text-xs font-medium text-[#52525B] hover:bg-[#F4F4F5]"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

