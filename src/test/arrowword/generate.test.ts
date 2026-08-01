import { describe, expect, it } from "vitest";
import { generateArrowword } from "@/lib/arrowword/generate";
import type { WordEntry } from "@/types/word";

describe("generateArrowword", () => {
  it("returns null grid with a message for an empty word list", () => {
    const result = generateArrowword([]);
    expect(result.grid).toBeNull();
    expect(result.message).toBeTruthy();
  });

  it("prefers crosswordAnswers over hebrew when both are present", () => {
    const words: WordEntry[] = [
      { english: "validity", hebrew: ["תוקף", "אמינות מדידה"], crosswordAnswers: ["תוקף"], category: "a" },
    ];
    const result = generateArrowword(words);
    expect(result.grid).not.toBeNull();
    expect(result.grid!.words[0].answer).toBe("תוקף");
  });

  it("falls back to the first hebrew answer when crosswordAnswers is absent", () => {
    const words: WordEntry[] = [{ english: "bias", hebrew: ["הטיה"], category: "a" }];
    const result = generateArrowword(words);
    expect(result.grid!.words[0].answer).toBe("הטיה");
  });

  it("places a small connected word bank fully", () => {
    const words: WordEntry[] = [
      { english: "one", hebrew: ["אבג"], category: "a" },
      { english: "two", hebrew: ["גדה"], category: "a" },
      { english: "three", hebrew: ["דוז"], category: "a" },
    ];
    const result = generateArrowword(words);
    expect(result.grid).not.toBeNull();
    expect(result.placedCount).toBe(3);
    expect(result.skippedWords).toHaveLength(0);
  });
});
