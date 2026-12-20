import type { Color, Square } from './types.ts';

export type AnnotationColor = 'green' | 'amber' | 'red' | 'blue';

export interface BoardArrow {
  from: Square;
  to: Square;
  color: AnnotationColor;
}

export interface BoardHighlight {
  square: Square;
  color: AnnotationColor;
}

export interface BoardAnnotations {
  arrows: BoardArrow[];
  highlights: BoardHighlight[];
}

export const ANNOTATION_COLORS: ReadonlyArray<{
  id: AnnotationColor;
  label: string;
  hex: string;
}> = [
  { id: 'green', label: 'Green', hex: '#15803D' },
  { id: 'amber', label: 'Amber', hex: '#B45309' },
  { id: 'red', label: 'Red', hex: '#B91C1C' },
  { id: 'blue', label: 'Blue', hex: '#1D4ED8' },
] as const;

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'] as const;

export function emptyAnnotations(): BoardAnnotations {
  return { arrows: [], highlights: [] };
}

export function cloneAnnotations(annotations?: BoardAnnotations): BoardAnnotations {
  if (!annotations) {
    return emptyAnnotations();
  }
  return {
    arrows: annotations.arrows.map((a) => ({ ...a })),
    highlights: annotations.highlights.map((h) => ({ ...h })),
  };
}

export function squareToGridCoords(
  square: Square,
  orientation: Color
): { col: number; row: number } {
  const fileIdx = FILES.indexOf(square[0] as (typeof FILES)[number]);
  const rankIdx = RANKS.indexOf(square[1] as (typeof RANKS)[number]);
  if (fileIdx === -1 || rankIdx === -1) {
    throw new Error(`Invalid square: "${square}"`);
  }

  if (orientation === 'w') {
    return { col: fileIdx, row: rankIdx };
  }
  return { col: 7 - fileIdx, row: 7 - rankIdx };
}

export function gridCoordsToSquare(
  col: number,
  row: number,
  orientation: Color
): Square | null {
  if (col < 0 || col > 7 || row < 0 || row > 7) {
    return null;
  }
  const fileIdx = orientation === 'w' ? col : 7 - col;
  const rankIdx = orientation === 'w' ? row : 7 - row;
  const file = FILES[fileIdx];
  const rank = RANKS[rankIdx];
  if (!file || !rank) {
    return null;
  }
  return `${file}${rank}` as Square;
}

export function pointToSquare(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  orientation: Color
): Square | null {
  if (rect.width <= 0 || rect.height <= 0) {
    return null;
  }
  const relX = clientX - rect.left;
  const relY = clientY - rect.top;
  if (relX < 0 || relY < 0 || relX >= rect.width || relY >= rect.height) {
    return null;
  }
  const col = Math.floor((relX / rect.width) * 8);
  const row = Math.floor((relY / rect.height) * 8);
  return gridCoordsToSquare(col, row, orientation);
}

export function squareCenterPercent(
  square: Square,
  orientation: Color
): { x: number; y: number } {
  const { col, row } = squareToGridCoords(square, orientation);
  return {
    x: (col + 0.5) * 12.5,
    y: (row + 0.5) * 12.5,
  };
}

export function toggleHighlight(
  annotations: BoardAnnotations,
  square: Square,
  color: AnnotationColor
): BoardAnnotations {
  const existing = annotations.highlights.find((h) => h.square === square);
  if (existing && existing.color === color) {
    return {
      ...annotations,
      highlights: annotations.highlights.filter((h) => h.square !== square),
    };
  }
  const filtered = annotations.highlights.filter((h) => h.square !== square);
  return {
    ...annotations,
    highlights: [...filtered, { square, color }],
  };
}

export function toggleArrow(
  annotations: BoardAnnotations,
  from: Square,
  to: Square,
  color: AnnotationColor
): BoardAnnotations {
  if (from === to) {
    return toggleHighlight(annotations, from, color);
  }
  const existing = annotations.arrows.find(
    (a) => a.from === from && a.to === to
  );
  if (existing && existing.color === color) {
    return {
      ...annotations,
      arrows: annotations.arrows.filter(
        (a) => !(a.from === from && a.to === to)
      ),
    };
  }
  const filtered = annotations.arrows.filter(
    (a) => !(a.from === from && a.to === to)
  );
  return {
    ...annotations,
    arrows: [...filtered, { from, to, color }],
  };
}

