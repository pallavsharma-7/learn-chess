import {
  ANNOTATION_COLORS,
  type AnnotationColor,
} from '../../chess/annotations.ts';

interface AnnotationToolbarProps {
  activeColor: AnnotationColor;
  hasAnnotations: boolean;
  onSelectColor: (color: AnnotationColor) => void;
  onClear: () => void;
}

export function AnnotationToolbar({
  activeColor,
  hasAnnotations,
  onSelectColor,
  onClear,
}: AnnotationToolbarProps) {
  return (
    <div className="mt-2.5 flex w-full max-w-[560px] flex-wrap items-center justify-between gap-2 border border-[#E4E2DC] bg-[#FFFFFF] px-3 py-2">
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-medium text-[#71717A]">Annotate:</span>
        <div className="flex items-center gap-1.5" role="group" aria-label="Annotation color">
          {ANNOTATION_COLORS.map((c) => {
            const isActive = activeColor === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectColor(c.id)}
                aria-label={`${c.label} annotation`}
                aria-pressed={isActive}
                className={`h-4 w-4 rounded-full border ${
                  isActive ? 'border-[#18181B] ring-2 ring-[#18181B]/30' : 'border-[#D4D4D8]'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            );
          })}
        </div>
        <span className="hidden text-[11px] text-[#71717A] sm:inline">
          Right-click or drag to highlight / draw arrows
        </span>
      </div>

      <button
        type="button"
        onClick={onClear}
        disabled={!hasAnnotations}
        className="border border-[#D4D4D8] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-medium text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B] disabled:cursor-not-allowed disabled:opacity-40"
      >
        Clear
      </button>
    </div>
  );
}

