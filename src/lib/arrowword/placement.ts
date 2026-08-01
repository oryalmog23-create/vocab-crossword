import type { WordEntry } from "@/types/word";
import { toDisplayGridWord, toGridWord } from "@/lib/words/normalize";
import type { AnswerWord, Direction } from "./types";

export interface PlacementCandidateWord {
  id: string;
  entry: WordEntry;
  /** The single fixed Hebrew answer for this word (display form, real final letters). */
  display: string;
  /** Same word, normalized to base-letter form — used for matching/intersections. */
  normalized: string;
}

export interface PlacementOutcome {
  placed: AnswerWord[];
  unplaced: WordEntry[];
}

type OccupiedEntry = { kind: "clue" } | { kind: "answer"; letter: string; left?: string; down?: string };

interface Bounds {
  minRow: number;
  maxRow: number;
  minCol: number;
  maxCol: number;
}

function key(row: number, col: number): string {
  return `${row},${col}`;
}

/** Coordinates of a word's clue cell, given its first answer-letter cell. */
function clueCoord(row: number, col: number, direction: Direction): { row: number; col: number } {
  return direction === "left" ? { row, col: col - 1 } : { row: row - 1, col };
}

/** Coordinates of the i-th answer letter, given the first letter's cell. */
function letterCoord(row: number, col: number, direction: Direction, i: number): { row: number; col: number } {
  return direction === "left" ? { row, col: col + i } : { row: row + i, col };
}

function boundsFor(row: number, col: number, direction: Direction, length: number): Bounds {
  const clue = clueCoord(row, col, direction);
  const last = letterCoord(row, col, direction, length - 1);
  return {
    minRow: Math.min(clue.row, row, last.row),
    maxRow: Math.max(clue.row, row, last.row),
    minCol: Math.min(clue.col, col, last.col),
    maxCol: Math.max(clue.col, col, last.col),
  };
}

function mergeBounds(a: Bounds | null, b: Bounds): Bounds {
  if (!a) return b;
  return {
    minRow: Math.min(a.minRow, b.minRow),
    maxRow: Math.max(a.maxRow, b.maxRow),
    minCol: Math.min(a.minCol, b.minCol),
    maxCol: Math.max(a.maxCol, b.maxCol),
  };
}

function area(b: Bounds): number {
  return (b.maxRow - b.minRow + 1) * (b.maxCol - b.minCol + 1);
}

/** Prefers placements that add the fewest new cells and keep the board close to square. */
function scoreCandidate(intersections: number, bounds: Bounds | null, candidateBounds: Bounds): number {
  const merged = mergeBounds(bounds, candidateBounds);
  const growth = bounds ? area(merged) - area(bounds) : area(merged);
  const height = merged.maxRow - merged.minRow + 1;
  const width = merged.maxCol - merged.minCol + 1;
  const aspectPenalty = Math.abs(height - width);
  return intersections * 200 - growth - aspectPenalty;
}

/**
 * Validates one full word placement (clue cell + every letter cell) against already
 * occupied cells. Returns the intersection count, or null if the placement is invalid:
 * the clue cell must be entirely free (no dual-clue support yet), every letter must
 * either match an existing intersecting letter or land on genuinely free space with no
 * accidental perpendicular touching, and the cell right after the last letter must stay
 * free so the word's length is never ambiguous.
 */
function canPlace(
  occupied: Map<string, OccupiedEntry>,
  normalized: string,
  row: number,
  col: number,
  direction: Direction
): number | null {
  const clue = clueCoord(row, col, direction);
  if (occupied.has(key(clue.row, clue.col))) return null;

  const after = letterCoord(row, col, direction, normalized.length);
  if (occupied.has(key(after.row, after.col))) return null;

  let intersections = 0;

  for (let i = 0; i < normalized.length; i++) {
    const { row: r, col: c } = letterCoord(row, col, direction, i);
    const letter = normalized[i];
    const existing = occupied.get(key(r, c));

    if (existing) {
      if (existing.kind !== "answer" || existing.letter !== letter) return null;
      if (direction === "left" && existing.left) return null;
      if (direction === "down" && existing.down) return null;
      intersections++;
    } else {
      const touchesPerpendicular =
        direction === "left" ? occupied.has(key(r - 1, c)) || occupied.has(key(r + 1, c)) : occupied.has(key(r, c - 1)) || occupied.has(key(r, c + 1));
      if (touchesPerpendicular) return null;
    }
  }

  return intersections;
}

function generateCandidateOrigins(normalized: string, occupied: Map<string, OccupiedEntry>): { row: number; col: number; direction: Direction }[] {
  const origins: { row: number; col: number; direction: Direction }[] = [];

  for (let i = 0; i < normalized.length; i++) {
    const letter = normalized[i];
    for (const [cellKey, cell] of occupied.entries()) {
      if (cell.kind !== "answer" || cell.letter !== letter) continue;
      const [r, c] = cellKey.split(",").map(Number);
      if (!cell.down) origins.push({ row: r - i, col: c, direction: "down" });
      if (!cell.left) origins.push({ row: r, col: c - i, direction: "left" });
    }
  }

  return origins;
}

interface BestPlacement {
  row: number;
  col: number;
  direction: Direction;
  score: number;
}

function findBestPlacement(word: PlacementCandidateWord, occupied: Map<string, OccupiedEntry>, bounds: Bounds | null): BestPlacement | null {
  let best: BestPlacement | null = null;

  for (const origin of generateCandidateOrigins(word.normalized, occupied)) {
    const intersections = canPlace(occupied, word.normalized, origin.row, origin.col, origin.direction);
    if (intersections === null || intersections === 0) continue;
    const candidateBounds = boundsFor(origin.row, origin.col, origin.direction, word.normalized.length);
    const score = scoreCandidate(intersections, bounds, candidateBounds);
    if (!best || score > best.score) {
      best = { row: origin.row, col: origin.col, direction: origin.direction, score };
    }
  }

  return best;
}

function placeAt(occupied: Map<string, OccupiedEntry>, placed: AnswerWord[], word: PlacementCandidateWord, row: number, col: number, direction: Direction): void {
  const clue = clueCoord(row, col, direction);
  occupied.set(key(clue.row, clue.col), { kind: "clue" });

  for (let i = 0; i < word.normalized.length; i++) {
    const { row: r, col: c } = letterCoord(row, col, direction, i);
    const cellKey = key(r, c);
    const existing = occupied.get(cellKey);
    if (existing && existing.kind === "answer") {
      if (direction === "left") existing.left = word.id;
      else existing.down = word.id;
    } else {
      occupied.set(cellKey, { kind: "answer", letter: word.normalized[i], [direction]: word.id } as OccupiedEntry);
    }
  }

  placed.push({
    id: word.id,
    entry: word.entry,
    answer: word.display,
    normalizedAnswer: word.normalized,
    direction,
    length: word.normalized.length,
    clueRow: clue.row,
    clueCol: clue.col,
    row,
    col,
  });
}

/** Builds the single fixed placement candidate for a word entry, or null if it has no usable answer. */
export function toPlacementCandidate(id: string, entry: WordEntry, hebrewAnswer: string): PlacementCandidateWord | null {
  const normalized = toGridWord(hebrewAnswer);
  if (normalized.length === 0) return null;
  return { id, entry, display: toDisplayGridWord(hebrewAnswer), normalized };
}

const MAX_DEFERRED_PASSES = 2;

/**
 * Places as many of the given words as possible into a single connected, dense
 * arrowword grid. Deterministic for a given input order — the outer retry loop in
 * `generate.ts` reshuffles word order between attempts.
 */
export function placeWords(words: PlacementCandidateWord[]): PlacementOutcome {
  if (words.length === 0) {
    return { placed: [], unplaced: [] };
  }

  const ordered = [...words].sort((a, b) => b.normalized.length - a.normalized.length);
  const occupied = new Map<string, OccupiedEntry>();
  const placed: AnswerWord[] = [];

  const [first, ...rest] = ordered;
  placeAt(occupied, placed, first, 0, 1, "left");
  let bounds: Bounds | null = boundsFor(0, 1, "left", first.normalized.length);

  let pending: PlacementCandidateWord[] = [];
  for (const word of rest) {
    const best = findBestPlacement(word, occupied, bounds);
    if (best) {
      placeAt(occupied, placed, word, best.row, best.col, best.direction);
      bounds = mergeBounds(bounds, boundsFor(best.row, best.col, best.direction, word.normalized.length));
    } else {
      pending.push(word);
    }
  }

  for (let pass = 0; pass < MAX_DEFERRED_PASSES && pending.length > 0; pass++) {
    const nextPending: PlacementCandidateWord[] = [];
    for (const word of pending) {
      const best = findBestPlacement(word, occupied, bounds);
      if (best) {
        placeAt(occupied, placed, word, best.row, best.col, best.direction);
        bounds = mergeBounds(bounds, boundsFor(best.row, best.col, best.direction, word.normalized.length));
      } else {
        nextPending.push(word);
      }
    }
    pending = nextPending;
  }

  return { placed, unplaced: pending.map((w) => w.entry) };
}
