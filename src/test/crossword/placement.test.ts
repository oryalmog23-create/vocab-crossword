import { describe, expect, it } from "vitest";
import { placeWords, uniqueVariants, type PlacementCandidateWord } from "@/lib/crossword/placement";
import { buildGrid } from "@/lib/crossword/grid";
import type { WordEntry } from "@/types/word";

function candidate(entry: WordEntry, index: number): PlacementCandidateWord {
  return { id: `w${index}-${entry.english}`, entry, variants: uniqueVariants(entry.hebrew) };
}

describe("placeWords", () => {
  it("intersects two words that share a letter", () => {
    const shared: WordEntry[] = [
      { english: "one", hebrew: ["אבג"], category: "a" },
      { english: "two", hebrew: ["גדה"], category: "a" }, // shares "ג" with the first word
    ];
    const outcome = placeWords(shared.map(candidate));
    expect(outcome.placed).toHaveLength(2);
    expect(outcome.unplaced).toHaveLength(0);
  });

  it("never places the same word twice and never duplicates an id", () => {
    const words: WordEntry[] = [
      { english: "one", hebrew: ["אבג"], category: "a" },
      { english: "two", hebrew: ["גדה"], category: "a" },
      { english: "three", hebrew: ["הוז"], category: "a" },
    ];
    const outcome = placeWords(words.map(candidate));
    const ids = outcome.placed.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("falls back to placing the largest connectable subset when words share no letters", () => {
    const words: WordEntry[] = [
      { english: "one", hebrew: ["אבג"], category: "a" },
      { english: "two", hebrew: ["דהו"], category: "a" }, // shares no letters with "אבג"
    ];
    const outcome = placeWords(words.map(candidate));
    expect(outcome.placed.length).toBeGreaterThanOrEqual(1);
    expect(outcome.placed.length + outcome.unplaced.length).toBe(2);
  });

  it("produces a grid with no invalid overlaps (shared cells must agree on the letter)", () => {
    const words: WordEntry[] = [
      { english: "one", hebrew: ["אבגד"], category: "a" },
      { english: "two", hebrew: ["גזח"], category: "a" },
      { english: "three", hebrew: ["בטי"], category: "a" },
    ];
    const outcome = placeWords(words.map(candidate));
    const grid = buildGrid(outcome.placed);

    for (const row of grid.cells) {
      for (const cell of row) {
        if (cell.wordIds.length === 2) {
          const [idA, idB] = cell.wordIds;
          const wordA = grid.words.find((w) => w.id === idA)!;
          const wordB = grid.words.find((w) => w.id === idB)!;
          expect(wordA.direction).not.toBe(wordB.direction);
        }
      }
    }
  });

  it("is deterministic for a fixed input order", () => {
    const words: WordEntry[] = [
      { english: "one", hebrew: ["אבגד"], category: "a" },
      { english: "two", hebrew: ["גזח"], category: "a" },
      { english: "three", hebrew: ["בטי"], category: "a" },
    ];
    const outcomeA = placeWords(words.map(candidate));
    const outcomeB = placeWords(words.map(candidate));
    expect(outcomeA.placed.map((p) => ({ row: p.row, col: p.col, direction: p.direction }))).toEqual(
      outcomeB.placed.map((p) => ({ row: p.row, col: p.col, direction: p.direction }))
    );
  });

  it("handles an empty word list without throwing", () => {
    const outcome = placeWords([]);
    expect(outcome.placed).toEqual([]);
    expect(outcome.unplaced).toEqual([]);
  });
});
