import { describe, expect, it } from "vitest";
import { createEmptyGlobalStats } from "@/lib/stats/schema";
import { recordHintUsed, recordPuzzleCompleted, recordWordAttempt } from "@/lib/stats/update";
import { overallSuccessRate } from "@/lib/stats/selectors";

const DAY = 24 * 60 * 60 * 1000;
// A fixed local-noon timestamp avoids the test flipping to a different calendar
// day depending on the machine's timezone.
const BASE = new Date(2026, 0, 15, 12, 0, 0).getTime();

describe("recordWordAttempt", () => {
  it("increments shown/correct counts and updates mastery score", () => {
    let stats = createEmptyGlobalStats();
    stats = recordWordAttempt(stats, "bias", true, BASE);
    expect(stats.perWord.bias.timesShown).toBe(1);
    expect(stats.perWord.bias.timesCorrect).toBe(1);
    expect(stats.perWord.bias.masteryScore).toBe(100);
    expect(stats.wordsSolvedCorrectly).toBe(1);
  });

  it("tracks mistakes separately from correct answers", () => {
    let stats = createEmptyGlobalStats();
    stats = recordWordAttempt(stats, "bias", false, BASE);
    expect(stats.perWord.bias.timesIncorrect).toBe(1);
    expect(stats.perWord.bias.masteryScore).toBe(0);
    expect(stats.mistakeCount).toBe(1);
  });

  it("does not mutate the input stats object", () => {
    const stats = createEmptyGlobalStats();
    const next = recordWordAttempt(stats, "bias", true, BASE);
    expect(stats.perWord.bias).toBeUndefined();
    expect(next.perWord.bias).toBeDefined();
  });

  it("keeps the streak at 1 on repeated activity within the same day", () => {
    let stats = createEmptyGlobalStats();
    stats = recordWordAttempt(stats, "a", true, BASE);
    stats = recordWordAttempt(stats, "b", true, BASE + 60_000);
    expect(stats.practiceDaysStreak.current).toBe(1);
  });

  it("increments the streak on consecutive days and resets after a gap", () => {
    let stats = createEmptyGlobalStats();
    stats = recordWordAttempt(stats, "a", true, BASE);
    stats = recordWordAttempt(stats, "a", true, BASE + DAY);
    expect(stats.practiceDaysStreak.current).toBe(2);

    stats = recordWordAttempt(stats, "a", true, BASE + DAY * 5);
    expect(stats.practiceDaysStreak.current).toBe(1);
    expect(stats.practiceDaysStreak.longest).toBe(2);
  });
});

describe("recordHintUsed / recordPuzzleCompleted", () => {
  it("counts hints and accumulates puzzle time", () => {
    let stats = createEmptyGlobalStats();
    stats = recordHintUsed(stats);
    stats = recordHintUsed(stats);
    stats = recordPuzzleCompleted(stats, 45_000);
    expect(stats.hintsUsed).toBe(2);
    expect(stats.puzzlesCompleted).toBe(1);
    expect(stats.totalPuzzleTimeMs).toBe(45_000);
  });
});

describe("overallSuccessRate", () => {
  it("is 0 with no attempts and computed correctly with a mix", () => {
    let stats = createEmptyGlobalStats();
    expect(overallSuccessRate(stats)).toBe(0);
    stats = recordWordAttempt(stats, "a", true, BASE);
    stats = recordWordAttempt(stats, "b", false, BASE);
    stats = recordWordAttempt(stats, "c", true, BASE);
    expect(overallSuccessRate(stats)).toBe(67);
  });
});

describe("persistence round-trip", () => {
  it("survives a JSON stringify/parse cycle unchanged", () => {
    let stats = createEmptyGlobalStats();
    stats = recordWordAttempt(stats, "bias", true, BASE);
    stats = recordPuzzleCompleted(stats, 12_345);
    const roundTripped = JSON.parse(JSON.stringify(stats));
    expect(roundTripped).toEqual(stats);
  });
});
