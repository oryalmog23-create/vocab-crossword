import type { Difficulty } from "@/types/settings";

export interface DifficultyConfig {
  /** Show a word bank (list of correct answers to pick from) while solving. */
  showWordBank: boolean;
  /** Maximum hints allowed per puzzle; null means unlimited. */
  maxHints: number | null;
  /** Whether letters are marked correct/incorrect as they're typed, vs. only on explicit check. */
  liveChecking: boolean;
  /** Whether "check word" / "check puzzle" are available before the puzzle is fully filled in. */
  checkDuringSolve: boolean;
}

export const DIFFICULTY_CONFIG: Record<Difficulty, DifficultyConfig> = {
  easy: {
    showWordBank: true,
    maxHints: null,
    liveChecking: true,
    checkDuringSolve: true,
  },
  medium: {
    showWordBank: false,
    maxHints: 3,
    liveChecking: false,
    checkDuringSolve: true,
  },
  hard: {
    showWordBank: false,
    maxHints: 1,
    liveChecking: false,
    checkDuringSolve: false,
  },
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: "קל",
  medium: "בינוני",
  hard: "קשה",
};
