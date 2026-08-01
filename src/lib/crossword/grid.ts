import type { Cell, CrosswordGrid, PlacedWord } from "./types";

/** Builds the final Cell/CrosswordGrid structure from a set of placed words with arbitrary (possibly negative) coordinates. */
export function buildGrid(placements: PlacedWord[]): CrosswordGrid {
  if (placements.length === 0) {
    return { width: 0, height: 0, cells: [], words: [] };
  }

  const minRow = Math.min(...placements.map((p) => p.row));
  const minCol = Math.min(...placements.map((p) => p.col));

  const shifted: PlacedWord[] = placements.map((p) => ({
    ...p,
    row: p.row - minRow,
    col: p.col - minCol,
  }));

  const maxRow = Math.max(...shifted.map((p) => (p.direction === "down" ? p.row + p.length - 1 : p.row)));
  const maxCol = Math.max(...shifted.map((p) => (p.direction === "across" ? p.col + p.length - 1 : p.col)));

  const height = maxRow + 1;
  const width = maxCol + 1;

  const cells: Cell[][] = Array.from({ length: height }, (_, row) =>
    Array.from({ length: width }, (_, col) => ({ row, col, letter: null, wordIds: [] }))
  );

  for (const word of shifted) {
    for (let i = 0; i < word.length; i++) {
      const row = word.direction === "down" ? word.row + i : word.row;
      const col = word.direction === "across" ? word.col + i : word.col;
      const cell = cells[row][col];
      cell.letter = word.normalizedAnswer[i];
      cell.wordIds.push(word.id);
    }
  }

  assignNumbers(cells, shifted);

  return { width, height, cells, words: shifted };
}

/** Standard crossword numbering: a cell is numbered if it starts an across and/or down word. */
function assignNumbers(cells: Cell[][], words: PlacedWord[]): void {
  const height = cells.length;
  const width = height > 0 ? cells[0].length : 0;
  let counter = 1;

  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      const cell = cells[row][col];
      if (cell.letter === null) continue;

      const startsAcross = cell.letter !== null && (col === 0 || cells[row][col - 1].letter === null) && col + 1 < width && cells[row][col + 1].letter !== null;
      const startsDown = cell.letter !== null && (row === 0 || cells[row - 1][col].letter === null) && row + 1 < height && cells[row + 1][col].letter !== null;

      if (startsAcross || startsDown) {
        cell.number = counter;
        for (const word of words) {
          if (word.row === row && word.col === col && ((word.direction === "across" && startsAcross) || (word.direction === "down" && startsDown))) {
            word.number = counter;
          }
        }
        counter++;
      }
    }
  }
}
