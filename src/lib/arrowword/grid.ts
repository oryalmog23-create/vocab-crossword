import type { AnswerWord, ArrowwordCell, ArrowwordGrid } from "./types";

/** Builds the final tagged-cell grid from a set of placed words with arbitrary (possibly negative) coordinates. */
export function buildArrowwordGrid(placements: AnswerWord[]): ArrowwordGrid {
  if (placements.length === 0) {
    return { width: 0, height: 0, cells: [], words: [] };
  }

  const minRow = Math.min(...placements.map((p) => Math.min(p.clueRow, p.row)));
  const minCol = Math.min(...placements.map((p) => Math.min(p.clueCol, p.col)));

  const shifted: AnswerWord[] = placements.map((p) => ({
    ...p,
    row: p.row - minRow,
    col: p.col - minCol,
    clueRow: p.clueRow - minRow,
    clueCol: p.clueCol - minCol,
  }));

  const maxRow = Math.max(...shifted.map((p) => Math.max(p.clueRow, p.direction === "down" ? p.row + p.length - 1 : p.row)));
  const maxCol = Math.max(...shifted.map((p) => Math.max(p.clueCol, p.direction === "left" ? p.col + p.length - 1 : p.col)));

  const height = maxRow + 1;
  const width = maxCol + 1;

  const cells: ArrowwordCell[][] = Array.from({ length: height }, (_, row) =>
    Array.from({ length: width }, (_, col): ArrowwordCell => ({ type: "blocked", row, col }))
  );

  for (const word of shifted) {
    cells[word.clueRow][word.clueCol] = {
      type: "clue",
      row: word.clueRow,
      col: word.clueCol,
      english: word.entry.english,
      direction: word.direction,
      answerId: word.id,
    };

    for (let i = 0; i < word.length; i++) {
      const row = word.direction === "down" ? word.row + i : word.row;
      const col = word.direction === "left" ? word.col + i : word.col;
      const existing = cells[row][col];
      const solution = word.normalizedAnswer[i];
      if (existing.type === "answer") {
        existing.answerIds.push(word.id);
      } else {
        cells[row][col] = { type: "answer", row, col, solution, answerIds: [word.id] };
      }
    }
  }

  return { width, height, cells, words: shifted };
}
