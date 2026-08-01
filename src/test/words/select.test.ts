import { describe, expect, it } from "vitest";
import { categoriesOf, pickRandomWords } from "@/lib/words/select";
import type { WordBank } from "@/types/word";

const bank: WordBank = [
  { english: "one", hebrew: ["אחד"], category: "a" },
  { english: "two", hebrew: ["שתיים"], category: "a" },
  { english: "three", hebrew: ["שלוש"], category: "b" },
  { english: "four", hebrew: ["ארבע"], category: "b" },
];

describe("pickRandomWords", () => {
  it("never returns duplicates", () => {
    const picked = pickRandomWords(bank, 4);
    const keys = new Set(picked.map((w) => w.english));
    expect(keys.size).toBe(picked.length);
  });

  it("never returns more than requested or than available", () => {
    expect(pickRandomWords(bank, 2)).toHaveLength(2);
    expect(pickRandomWords(bank, 100)).toHaveLength(bank.length);
  });

  it("handles an empty bank without throwing", () => {
    expect(pickRandomWords([], 5)).toEqual([]);
  });

  it("filters by category", () => {
    const picked = pickRandomWords(bank, 10, "a");
    expect(picked.every((w) => w.category === "a")).toBe(true);
    expect(picked).toHaveLength(2);
  });
});

describe("categoriesOf", () => {
  it("returns the unique sorted category list", () => {
    expect(categoriesOf(bank)).toEqual(["a", "b"]);
  });
});
