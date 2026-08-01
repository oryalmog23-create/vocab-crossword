import { describe, expect, it } from "vitest";
import { selectWords } from "@/lib/srs/selectWords";
import type { WordStat } from "@/types/stats";
import type { WordEntry } from "@/types/word";

const NOW = new Date(2026, 0, 15).getTime();
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const pool: WordEntry[] = [
  { english: "wrongLast", hebrew: ["א"], category: "a" },
  { english: "longUnpracticed", hebrew: ["ב"], category: "a" },
  { english: "brandNew", hebrew: ["ג"], category: "a" },
  { english: "lowSuccess", hebrew: ["ד"], category: "a" },
  { english: "wellKnown", hebrew: ["ה"], category: "a" },
];

function stat(overrides: Partial<WordStat>): WordStat {
  return {
    english: "x",
    timesShown: 5,
    timesCorrect: 4,
    timesIncorrect: 1,
    lastPracticedAt: NOW,
    lastCorrect: true,
    masteryScore: 80,
    ...overrides,
  };
}

const stats: Record<string, WordStat> = {
  wrongLast: stat({ english: "wrongLast", lastCorrect: false, masteryScore: 70 }),
  longUnpracticed: stat({ english: "longUnpracticed", lastCorrect: true, lastPracticedAt: NOW - WEEK_MS * 2, masteryScore: 90 }),
  lowSuccess: stat({ english: "lowSuccess", lastCorrect: true, masteryScore: 30, lastPracticedAt: NOW }),
  wellKnown: stat({ english: "wellKnown", lastCorrect: true, masteryScore: 95, lastPracticedAt: NOW }),
  // brandNew intentionally has no entry in stats
};

describe("selectWords", () => {
  it("prioritizes the wrong/unpracticed/new/low-success tiers over a well-known word", () => {
    // Only 4 slots for 5 candidates: the well-known word (lowest priority tier) must be dropped.
    const picked = selectWords(pool, stats, 4, { now: NOW, randomness: 0 });
    const englishSet = new Set(picked.map((w) => w.english));
    expect(englishSet.has("wellKnown")).toBe(false);
    expect(englishSet).toEqual(new Set(["wrongLast", "longUnpracticed", "brandNew", "lowSuccess"]));
  });

  it("never returns duplicates and respects the requested count", () => {
    const picked = selectWords(pool, stats, 3, { now: NOW });
    const keys = new Set(picked.map((w) => w.english));
    expect(keys.size).toBe(picked.length);
    expect(picked).toHaveLength(3);
  });

  it("handles an empty pool without throwing", () => {
    expect(selectWords([], stats, 5)).toEqual([]);
  });

  it("filters by category", () => {
    const mixed: WordEntry[] = [...pool, { english: "otherCat", hebrew: ["ז"], category: "b" }];
    const picked = selectWords(mixed, stats, 10, { category: "a", now: NOW });
    expect(picked.every((w) => w.category === "a")).toBe(true);
  });
});
