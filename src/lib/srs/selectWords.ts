import type { WordStat } from "@/types/stats";
import type { WordEntry } from "@/types/word";
import { shuffle } from "@/lib/words/select";

const LONG_UNPRACTICED_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const LOW_SUCCESS_THRESHOLD = 60;

/** Lower tier number = higher priority, per the product spec's ordering. */
function priorityTier(entry: WordEntry, stats: Record<string, WordStat>, now: number): number {
  const stat = stats[entry.english];

  if (!stat || stat.timesShown === 0) return 2; // new word
  if (stat.lastCorrect === false) return 0; // most recently answered wrong
  if (stat.lastPracticedAt !== null && now - stat.lastPracticedAt > LONG_UNPRACTICED_MS) return 1; // long unpracticed
  if (stat.masteryScore < LOW_SUCCESS_THRESHOLD) return 3; // low success rate
  return 4; // well practiced, lowest priority
}

export interface SelectWordsOptions {
  category?: string;
  now?: number;
  /** 0-1: how much random jitter to mix into the ranking within/between tiers. */
  randomness?: number;
}

/**
 * Picks up to `n` words to practice next, prioritizing (in order): words answered
 * wrong last time, words not practiced in a while, brand-new words, and words with
 * a low overall success rate — with a random component so results stay varied.
 */
export function selectWords(
  pool: WordEntry[],
  stats: Record<string, WordStat>,
  n: number,
  options: SelectWordsOptions = {}
): WordEntry[] {
  const { category = "all", now = Date.now(), randomness = 0.3 } = options;

  const candidates = category === "all" ? pool : pool.filter((w) => w.category === category);
  if (candidates.length === 0 || n <= 0) return [];

  const ranked = candidates
    .map((entry) => ({
      entry,
      tier: priorityTier(entry, stats, now),
      jitter: Math.random() * randomness,
    }))
    .sort((a, b) => a.tier + a.jitter - (b.tier + b.jitter));

  const picked = ranked.slice(0, Math.min(n, ranked.length)).map((r) => r.entry);
  return shuffle(picked);
}
