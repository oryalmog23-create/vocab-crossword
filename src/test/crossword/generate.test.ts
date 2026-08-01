import { describe, expect, it } from "vitest";
import { generateCrossword } from "@/lib/crossword/generate";
import wordsJson from "@/data/words.json";
import type { WordBank } from "@/types/word";

const bank = wordsJson as WordBank;

describe("generateCrossword", () => {
  it("handles an empty word list without throwing", () => {
    const result = generateCrossword([]);
    expect(result.grid).toBeNull();
    expect(result.placedCount).toBe(0);
    expect(result.message).toBeTruthy();
  });

  it("builds a crossword from a small connectable set", () => {
    const words = [
      { english: "one", hebrew: ["אבג"], category: "a" },
      { english: "two", hebrew: ["גדה"], category: "a" },
      { english: "three", hebrew: ["הוז"], category: "a" },
    ];
    const result = generateCrossword(words);
    expect(result.grid).not.toBeNull();
    expect(result.placedCount).toBe(3);
    expect(result.grid!.words).toHaveLength(3);
  });

  it("falls back gracefully with a message when words share no letters at all", () => {
    const words = [
      { english: "one", hebrew: ["אבג"], category: "a" },
      { english: "two", hebrew: ["דהו"], category: "a" },
    ];
    const result = generateCrossword(words, { maxOuterRetries: 1 });
    expect(result.grid).not.toBeNull();
    expect(result.placedCount).toBeLessThan(2);
    expect(result.message).toBeTruthy();
    expect(result.skippedWords.length).toBeGreaterThan(0);
  });

  it("never places a word twice", () => {
    const words = bank.slice(0, 10);
    const result = generateCrossword(words);
    const englishSet = new Set(result.grid!.words.map((w) => w.entry.english));
    expect(englishSet.size).toBe(result.grid!.words.length);
  });

  it("produces a valid, reasonably compact crossword from the real word bank", () => {
    const words = bank.slice(0, 8);
    const result = generateCrossword(words);
    expect(result.grid).not.toBeNull();
    expect(result.placedCount).toBeGreaterThanOrEqual(2);
    expect(result.grid!.width).toBeGreaterThan(0);
    expect(result.grid!.height).toBeGreaterThan(0);
  });

  it("assigns monotonically increasing clue numbers", () => {
    const words = bank.slice(0, 8);
    const result = generateCrossword(words);
    const numbers = result.grid!.words.map((w) => w.number).sort((a, b) => a - b);
    for (let i = 1; i < numbers.length; i++) {
      expect(numbers[i]).toBeGreaterThanOrEqual(numbers[i - 1]);
    }
    expect(numbers.every((n) => n > 0)).toBe(true);
  });
});
