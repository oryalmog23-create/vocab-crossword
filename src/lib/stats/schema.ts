import type { GlobalStats, WordStat } from "@/types/stats";

export function createEmptyWordStat(english: string): WordStat {
  return {
    english,
    timesShown: 0,
    timesCorrect: 0,
    timesIncorrect: 0,
    lastPracticedAt: null,
    lastCorrect: null,
    masteryScore: 0,
  };
}

export function createEmptyGlobalStats(): GlobalStats {
  return {
    puzzlesCompleted: 0,
    wordsSolvedCorrectly: 0,
    mistakeCount: 0,
    hintsUsed: 0,
    totalPuzzleTimeMs: 0,
    practiceDaysStreak: { current: 0, longest: 0, lastDay: null },
    perWord: {},
  };
}
