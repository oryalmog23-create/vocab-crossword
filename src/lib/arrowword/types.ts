import type { WordEntry } from "@/types/word";

/**
 * Fill direction for an answer, relative to its clue cell. "left" reads right-to-left
 * (Hebrew): the clue cell sits to the right of the answer, and the first letter is the
 * cell immediately to its left. "down" reads top-to-bottom: the clue cell sits above the
 * answer, first letter directly below it.
 */
export type Direction = "left" | "down";

export interface AnswerWord {
  id: string;
  entry: WordEntry;
  /** The single fixed Hebrew answer chosen for this grid, display form (real final letters). */
  answer: string;
  /** Normalized (base-letter-form) grid word, same length/index-correspondence as `answer`. */
  normalizedAnswer: string;
  direction: Direction;
  length: number;
  /** Coordinates of the word's own clue cell. */
  clueRow: number;
  clueCol: number;
  /** Coordinates of the first answer letter cell. */
  row: number;
  col: number;
}

export interface ClueCell {
  type: "clue";
  row: number;
  col: number;
  english: string;
  direction: Direction;
  answerId: string;
}

export interface AnswerCell {
  type: "answer";
  row: number;
  col: number;
  /** Normalized (base-letter-form) target letter used to check a typed answer. */
  solution: string;
  /** One id normally; two when an across ("left") and a down answer intersect here. */
  answerIds: string[];
}

export interface BlockedCell {
  type: "blocked";
  row: number;
  col: number;
}

export type ArrowwordCell = ClueCell | AnswerCell | BlockedCell;

export interface ArrowwordGrid {
  width: number;
  height: number;
  cells: ArrowwordCell[][];
  words: AnswerWord[];
}

export interface GenerateArrowwordResult {
  grid: ArrowwordGrid | null;
  placedCount: number;
  requestedCount: number;
  skippedWords: WordEntry[];
  message?: string;
}
