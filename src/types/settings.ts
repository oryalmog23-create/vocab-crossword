export type Difficulty = "easy" | "medium" | "hard";

/**
 * "numbered" — classic crossword: numbered cells + separate מאוזן/מאונך clue lists.
 * "arrow" — תשחץ: the same grid, but each clue sits directly next to where its
 * answer starts, with an arrow pointing the fill direction, and no separate list.
 */
export type PuzzleStyle = "numbered" | "arrow";

export const WORD_COUNT_PRESETS = [5, 8, 10, 15] as const;

export interface Settings {
  wordCount: number;
  difficulty: Difficulty;
  puzzleStyle: PuzzleStyle;
  /** "all" means no category filter. */
  category: string;
}

export const DEFAULT_SETTINGS: Settings = {
  wordCount: 8,
  difficulty: "medium",
  puzzleStyle: "numbered",
  category: "all",
};

export const PUZZLE_STYLE_LABELS: Record<PuzzleStyle, string> = {
  numbered: "תשבץ (עם רשימת הגדרות)",
  arrow: "תשחץ (הגדרה + חץ ליד כל תשובה)",
};
