import { describe, expect, it } from "vitest";
import { placeWords, toPlacementCandidate, type PlacementCandidateWord } from "@/lib/arrowword/placement";
import { buildArrowwordGrid } from "@/lib/arrowword/grid";
import type { WordEntry } from "@/types/word";

function candidate(entry: WordEntry, index: number): PlacementCandidateWord {
  const candidate = toPlacementCandidate(`w${index}-${entry.english}`, entry, entry.hebrew[0]);
  if (!candidate) throw new Error(`no usable answer for ${entry.english}`);
  return candidate;
}

function words(pairs: [string, string][]): WordEntry[] {
  return pairs.map(([english, hebrew]) => ({ english, hebrew: [hebrew], category: "a" }));
}

describe("placeWords (arrowword)", () => {
  it("places a horizontal ('left') word with the clue cell one column before the first letter, letters continuing in increasing column order", () => {
    const outcome = placeWords(words([["one", "אבג"]]).map(candidate));
    const word = outcome.placed[0];
    expect(word.direction).toBe("left");
    expect(word.clueRow).toBe(word.row);
    expect(word.clueCol).toBe(word.col - 1);
    // Letter i lives at col = word.col + i (increasing column = continuing left visually under dir=rtl rendering).
    expect(word.col).toBeGreaterThan(word.clueCol);
  });

  it("places a vertical ('down') word with the clue cell one row above the first letter", () => {
    const shared: WordEntry[] = words([
      ["one", "אבג"],
      ["two", "בדה"], // shares "ב" — should cross vertically off the horizontal word
    ]);
    const outcome = placeWords(shared.map(candidate));
    const downWord = outcome.placed.find((w) => w.direction === "down");
    expect(downWord).toBeDefined();
    expect(downWord!.clueCol).toBe(downWord!.col);
    expect(downWord!.clueRow).toBe(downWord!.row - 1);
  });

  it("intersects two words that share a letter, agreeing on the shared cell", () => {
    const shared = words([
      ["one", "אבג"],
      ["two", "גדה"], // shares "ג"
    ]);
    const outcome = placeWords(shared.map(candidate));
    expect(outcome.placed).toHaveLength(2);
    expect(outcome.unplaced).toHaveLength(0);

    const grid = buildArrowwordGrid(outcome.placed);
    for (const row of grid.cells) {
      for (const cell of row) {
        if (cell.type === "answer" && cell.answerIds.length === 2) {
          const [idA, idB] = cell.answerIds;
          const wordA = grid.words.find((w) => w.id === idA)!;
          const wordB = grid.words.find((w) => w.id === idB)!;
          expect(wordA.direction).not.toBe(wordB.direction);
        }
      }
    }
  });

  it("never places two different letters in the same answer cell", () => {
    // "אבג" and "אדה" both start with א but diverge — must not be forced to cross incorrectly.
    const conflicting = words([
      ["one", "אבג"],
      ["two", "אדה"],
    ]);
    const outcome = placeWords(conflicting.map(candidate));
    const grid = buildArrowwordGrid(outcome.placed);
    for (const row of grid.cells) {
      for (const cell of row) {
        if (cell.type !== "answer") continue;
        const letters = new Set(
          cell.answerIds.map((id) => {
            const word = grid.words.find((w) => w.id === id)!;
            const index = word.direction === "left" ? cell.col - word.col : cell.row - word.row;
            return word.normalizedAnswer[index];
          })
        );
        expect(letters.size).toBe(1);
      }
    }
  });

  it("never places a clue cell on top of another clue or answer cell", () => {
    const many = words([
      ["one", "אבגד"],
      ["two", "בהוז"],
      ["three", "גחטי"],
      ["four", "דכלמ"],
    ]);
    const outcome = placeWords(many.map(candidate));
    const grid = buildArrowwordGrid(outcome.placed);

    const clueCoords = grid.words.map((w) => `${w.clueRow},${w.clueCol}`);
    expect(new Set(clueCoords).size).toBe(clueCoords.length);

    for (const word of grid.words) {
      const cell = grid.cells[word.clueRow][word.clueCol];
      expect(cell.type).toBe("clue");
    }
  });

  it("keeps every placed word fully within the final grid bounds", () => {
    const many = words([
      ["one", "אבגד"],
      ["two", "בהוז"],
      ["three", "גחטי"],
    ]);
    const outcome = placeWords(many.map(candidate));
    const grid = buildArrowwordGrid(outcome.placed);

    for (const word of grid.words) {
      expect(word.clueRow).toBeGreaterThanOrEqual(0);
      expect(word.clueCol).toBeGreaterThanOrEqual(0);
      expect(word.clueRow).toBeLessThan(grid.height);
      expect(word.clueCol).toBeLessThan(grid.width);
      for (let i = 0; i < word.length; i++) {
        const row = word.direction === "down" ? word.row + i : word.row;
        const col = word.direction === "left" ? word.col + i : word.col;
        expect(row).toBeGreaterThanOrEqual(0);
        expect(col).toBeGreaterThanOrEqual(0);
        expect(row).toBeLessThan(grid.height);
        expect(col).toBeLessThan(grid.width);
      }
    }
  });

  it("falls back to placing the largest connectable subset when words share no letters", () => {
    const disjoint = words([
      ["one", "אבג"],
      ["two", "דהו"],
    ]);
    const outcome = placeWords(disjoint.map(candidate));
    expect(outcome.placed.length).toBeGreaterThanOrEqual(1);
    expect(outcome.placed.length + outcome.unplaced.length).toBe(2);
  });

  it("is deterministic for a fixed input order", () => {
    const many = words([
      ["one", "אבגד"],
      ["two", "בהוז"],
      ["three", "גחטי"],
    ]);
    const outcomeA = placeWords(many.map(candidate));
    const outcomeB = placeWords(many.map(candidate));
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

describe("buildArrowwordGrid", () => {
  it("tags every cell as exactly one of clue, answer, or blocked", () => {
    const many = words([
      ["one", "אבגד"],
      ["two", "בהוז"],
      ["three", "גחטי"],
    ]);
    const outcome = placeWords(many.map(candidate));
    const grid = buildArrowwordGrid(outcome.placed);

    for (const row of grid.cells) {
      for (const cell of row) {
        expect(["clue", "answer", "blocked"]).toContain(cell.type);
      }
    }
  });
});
