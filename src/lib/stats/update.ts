import type { GlobalStats, PracticeDaysStreak } from "@/types/stats";
import { createEmptyGlobalStats, createEmptyWordStat } from "./schema";

function toLocalDateString(ms: number): string {
  const d = new Date(ms);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/** Simple day-string comparison streak: no timezone-aware session tracking, just "was it yesterday or today?". */
function bumpStreak(streak: PracticeDaysStreak, now: number): PracticeDaysStreak {
  const today = toLocalDateString(now);
  if (streak.lastDay === today) return streak;

  if (streak.lastDay === null) {
    return { current: 1, longest: Math.max(1, streak.longest), lastDay: today };
  }

  const yesterday = toLocalDateString(now - ONE_DAY_MS);
  if (streak.lastDay === yesterday) {
    const current = streak.current + 1;
    return { current, longest: Math.max(current, streak.longest), lastDay: today };
  }

  return { current: 1, longest: Math.max(1, streak.longest), lastDay: today };
}

/** Pure reducer: records one answer attempt for a word and updates derived stats. */
export function recordWordAttempt(stats: GlobalStats, english: string, correct: boolean, now: number = Date.now()): GlobalStats {
  const prev = stats.perWord[english] ?? createEmptyWordStat(english);
  const timesShown = prev.timesShown + 1;
  const timesCorrect = prev.timesCorrect + (correct ? 1 : 0);
  const timesIncorrect = prev.timesIncorrect + (correct ? 0 : 1);
  const masteryScore = Math.round((timesCorrect / timesShown) * 100);

  return {
    ...stats,
    wordsSolvedCorrectly: stats.wordsSolvedCorrectly + (correct ? 1 : 0),
    mistakeCount: stats.mistakeCount + (correct ? 0 : 1),
    perWord: {
      ...stats.perWord,
      [english]: { english, timesShown, timesCorrect, timesIncorrect, lastPracticedAt: now, lastCorrect: correct, masteryScore },
    },
    practiceDaysStreak: bumpStreak(stats.practiceDaysStreak, now),
  };
}

export function recordHintUsed(stats: GlobalStats): GlobalStats {
  return { ...stats, hintsUsed: stats.hintsUsed + 1 };
}

export function recordPuzzleCompleted(stats: GlobalStats, durationMs: number): GlobalStats {
  return {
    ...stats,
    puzzlesCompleted: stats.puzzlesCompleted + 1,
    totalPuzzleTimeMs: stats.totalPuzzleTimeMs + Math.max(0, durationMs),
  };
}

export function resetStats(): GlobalStats {
  return createEmptyGlobalStats();
}
