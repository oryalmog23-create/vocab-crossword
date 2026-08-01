import type { Direction } from "./types";

export interface Bounds {
  minRow: number;
  maxRow: number;
  minCol: number;
  maxCol: number;
}

export function boundsArea(bounds: Bounds | null): number {
  if (!bounds) return 0;
  return (bounds.maxRow - bounds.minRow + 1) * (bounds.maxCol - bounds.minCol + 1);
}

export function expandBounds(
  bounds: Bounds | null,
  row: number,
  col: number,
  direction: Direction,
  length: number
): Bounds {
  const endRow = direction === "down" ? row + length - 1 : row;
  const endCol = direction === "across" ? col + length - 1 : col;

  if (!bounds) {
    return {
      minRow: Math.min(row, endRow),
      maxRow: Math.max(row, endRow),
      minCol: Math.min(col, endCol),
      maxCol: Math.max(col, endCol),
    };
  }

  return {
    minRow: Math.min(bounds.minRow, row, endRow),
    maxRow: Math.max(bounds.maxRow, row, endRow),
    minCol: Math.min(bounds.minCol, col, endCol),
    maxCol: Math.max(bounds.maxCol, col, endCol),
  };
}

/** Higher is better: rewards intersections, penalizes growing the board and stretching its aspect ratio. */
export function scoreCandidate(
  intersections: number,
  currentBounds: Bounds | null,
  row: number,
  col: number,
  direction: Direction,
  length: number
): number {
  const newBounds = expandBounds(currentBounds, row, col, direction, length);
  const growth = boundsArea(newBounds) - boundsArea(currentBounds);
  const width = newBounds.maxCol - newBounds.minCol + 1;
  const height = newBounds.maxRow - newBounds.minRow + 1;
  const aspectPenalty = Math.abs(width - height);

  return intersections * 3 - growth * 0.5 - aspectPenalty * 0.1;
}
