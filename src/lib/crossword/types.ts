import type { WordEntry } from "@/types/word";

export type Direction = "across" | "down";

export interface PlacedWord {
  id: string;
  entry: WordEntry;
  /** The specific accepted Hebrew answer chosen for this grid, display form. */
  answer: string;
  /** Normalized (base-letter-form) grid word, same length/index-correspondence as `answer`. */
  normalizedAnswer: string;
  row: number;
  col: number;
  direction: Direction;
  number: number;
  length: number;
}

export interface Cell {
  row: number;
  col: number;
  /** Normalized (base-form) letter stored for matching, or null for a blocked/empty cell. */
  letter: string | null;
  number?: number;
  wordIds: string[];
}

export interface CrosswordGrid {
  width: number;
  height: number;
  cells: Cell[][];
  words: PlacedWord[];
}

export interface GenerateCrosswordResult {
  grid: CrosswordGrid | null;
  placedCount: number;
  requestedCount: number;
  skippedWords: WordEntry[];
  message?: string;
}
