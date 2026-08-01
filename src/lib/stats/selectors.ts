import type { GlobalStats, WordStat } from "@/types/stats";
import type { WordBank } from "@/types/word";

export function overallSuccessRate(stats: GlobalStats): number {
  const total = stats.wordsSolvedCorrectly + stats.mistakeCount;
  if (total === 0) return 0;
  return Math.round((stats.wordsSolvedCorrectly / total) * 100);
}

export function averagePuzzleTimeMs(stats: GlobalStats): number {
  if (stats.puzzlesCompleted === 0) return 0;
  return Math.round(stats.totalPuzzleTimeMs / stats.puzzlesCompleted);
}

export function hardestWords(stats: GlobalStats, limit: number = 10): WordStat[] {
  return Object.values(stats.perWord)
    .filter((w) => w.timesShown > 0)
    .sort((a, b) => a.masteryScore - b.masteryScore || b.timesIncorrect - a.timesIncorrect)
    .slice(0, limit);
}

export function wellLearnedWords(stats: GlobalStats, limit: number = 10): WordStat[] {
  return Object.values(stats.perWord)
    .filter((w) => w.timesShown >= 2 && w.masteryScore >= 80)
    .sort((a, b) => b.masteryScore - a.masteryScore)
    .slice(0, limit);
}

export function barelyPracticedCount(bank: WordBank, stats: GlobalStats, threshold: number = 1): number {
  return bank.filter((w) => (stats.perWord[w.english]?.timesShown ?? 0) < threshold).length;
}
