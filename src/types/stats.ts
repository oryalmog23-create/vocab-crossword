export interface WordStat {
  english: string;
  timesShown: number;
  timesCorrect: number;
  timesIncorrect: number;
  lastPracticedAt: number | null;
  /** Whether the most recent attempt was correct; drives spaced-repetition priority. */
  lastCorrect: boolean | null;
  /** 0-100 derived score; higher means better mastered. */
  masteryScore: number;
}

export interface PracticeDaysStreak {
  current: number;
  longest: number;
  /** YYYY-MM-DD, local date of the last qualifying activity. */
  lastDay: string | null;
}

export interface GlobalStats {
  puzzlesCompleted: number;
  wordsSolvedCorrectly: number;
  mistakeCount: number;
  hintsUsed: number;
  totalPuzzleTimeMs: number;
  practiceDaysStreak: PracticeDaysStreak;
  perWord: Record<string, WordStat>;
}
