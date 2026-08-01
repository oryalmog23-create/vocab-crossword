import type { WordEntry } from "@/types/word";
import { toDisplayGridWord, toGridWord } from "@/lib/words/normalize";
import type { Direction, PlacedWord } from "./types";
import { type Bounds, expandBounds, scoreCandidate } from "./scoring";

export interface WordVariant {
  display: string;
  normalized: string;
}

export interface PlacementCandidateWord {
  id: string;
  entry: WordEntry;
  variants: WordVariant[];
}

export interface PlacementOutcome {
  placed: PlacedWord[];
  unplaced: WordEntry[];
}

interface OccupiedCell {
  letter: string;
  across?: string;
  down?: string;
}

/** Deduplicates hebrew answers by their normalized grid form and drops any that end up empty. */
export function uniqueVariants(hebrew: string[]): WordVariant[] {
  const seen = new Set<string>();
  const variants: WordVariant[] = [];
  for (const raw of hebrew) {
    const normalized = toGridWord(raw);
    if (normalized.length === 0 || seen.has(normalized)) continue;
    seen.add(normalized);
    variants.push({ display: toDisplayGridWord(raw), normalized });
  }
  return variants;
}

function key(row: number, col: number): string {
  return `${row},${col}`;
}

function longestVariant(word: PlacementCandidateWord): WordVariant {
  return word.variants.reduce((best, v) => (v.normalized.length > best.normalized.length ? v : best));
}

/** Validates a placement against already-occupied cells; returns the intersection count or null if invalid. */
function canPlace(
  occupied: Map<string, OccupiedCell>,
  normalized: string,
  row: number,
  col: number,
  direction: Direction
): number | null {
  let intersections = 0;

  for (let i = 0; i < normalized.length; i++) {
    const r = direction === "down" ? row + i : row;
    const c = direction === "across" ? col + i : col;
    const existing = occupied.get(key(r, c));
    const letter = normalized[i];

    if (existing) {
      if (existing.letter !== letter) return null;
      if (direction === "across" && existing.across) return null;
      if (direction === "down" && existing.down) return null;
      intersections++;
    } else {
      const blocked =
        direction === "across"
          ? occupied.has(key(r - 1, c)) || occupied.has(key(r + 1, c))
          : occupied.has(key(r, c - 1)) || occupied.has(key(r, c + 1));
      if (blocked) return null;
    }
  }

  const beforeKey = direction === "across" ? key(row, col - 1) : key(row - 1, col);
  const afterKey = direction === "across" ? key(row, col + normalized.length) : key(row + normalized.length, col);
  if (occupied.has(beforeKey) || occupied.has(afterKey)) return null;

  return intersections;
}

function generateCandidateOrigins(
  normalized: string,
  occupied: Map<string, OccupiedCell>
): { row: number; col: number; direction: Direction }[] {
  const origins: { row: number; col: number; direction: Direction }[] = [];

  for (let i = 0; i < normalized.length; i++) {
    const letter = normalized[i];
    for (const [cellKey, cell] of occupied.entries()) {
      if (cell.letter !== letter) continue;
      const [r, c] = cellKey.split(",").map(Number);
      if (!cell.across) origins.push({ row: r, col: c - i, direction: "across" });
      if (!cell.down) origins.push({ row: r - i, col: c, direction: "down" });
    }
  }

  return origins;
}

interface BestPlacement {
  variant: WordVariant;
  row: number;
  col: number;
  direction: Direction;
  score: number;
}

function findBestPlacement(
  word: PlacementCandidateWord,
  occupied: Map<string, OccupiedCell>,
  bounds: Bounds | null
): BestPlacement | null {
  let best: BestPlacement | null = null;

  for (const variant of word.variants) {
    const origins = generateCandidateOrigins(variant.normalized, occupied);
    for (const origin of origins) {
      const intersections = canPlace(occupied, variant.normalized, origin.row, origin.col, origin.direction);
      if (intersections === null || intersections === 0) continue;
      const score = scoreCandidate(intersections, bounds, origin.row, origin.col, origin.direction, variant.normalized.length);
      if (!best || score > best.score) {
        best = { variant, row: origin.row, col: origin.col, direction: origin.direction, score };
      }
    }
  }

  return best;
}

function placeAt(
  occupied: Map<string, OccupiedCell>,
  placed: PlacedWord[],
  word: PlacementCandidateWord,
  variant: WordVariant,
  row: number,
  col: number,
  direction: Direction
): void {
  for (let i = 0; i < variant.normalized.length; i++) {
    const r = direction === "down" ? row + i : row;
    const c = direction === "across" ? col + i : col;
    const cellKey = key(r, c);
    const existing = occupied.get(cellKey);
    if (existing) {
      if (direction === "across") existing.across = word.id;
      else existing.down = word.id;
    } else {
      occupied.set(cellKey, {
        letter: variant.normalized[i],
        [direction]: word.id,
      } as OccupiedCell);
    }
  }

  placed.push({
    id: word.id,
    entry: word.entry,
    answer: variant.display,
    normalizedAnswer: variant.normalized,
    row,
    col,
    direction,
    number: 0,
    length: variant.normalized.length,
  });
}

const MAX_DEFERRED_PASSES = 2;

/**
 * Places as many of the given words as possible into a single connected crossword.
 * Deterministic for a given input order — the only randomness in the overall
 * generation flow lives in the outer retry loop in `generate.ts`, which reshuffles
 * word order between attempts.
 */
export function placeWords(words: PlacementCandidateWord[]): PlacementOutcome {
  const usable = words.filter((w) => w.variants.length > 0);
  if (usable.length === 0) {
    return { placed: [], unplaced: words.map((w) => w.entry) };
  }

  const ordered = [...usable].sort((a, b) => longestVariant(b).normalized.length - longestVariant(a).normalized.length);

  const occupied = new Map<string, OccupiedCell>();
  const placed: PlacedWord[] = [];
  let bounds: Bounds | null = null;

  const [first, ...rest] = ordered;
  const firstVariant = longestVariant(first);
  placeAt(occupied, placed, first, firstVariant, 0, 0, "across");
  bounds = expandBounds(null, 0, 0, "across", firstVariant.normalized.length);

  let pending: PlacementCandidateWord[] = [];
  for (const word of rest) {
    const best = findBestPlacement(word, occupied, bounds);
    if (best) {
      placeAt(occupied, placed, word, best.variant, best.row, best.col, best.direction);
      bounds = expandBounds(bounds, best.row, best.col, best.direction, best.variant.normalized.length);
    } else {
      pending.push(word);
    }
  }

  for (let pass = 0; pass < MAX_DEFERRED_PASSES && pending.length > 0; pass++) {
    const nextPending: PlacementCandidateWord[] = [];
    for (const word of pending) {
      const best = findBestPlacement(word, occupied, bounds);
      if (best) {
        placeAt(occupied, placed, word, best.variant, best.row, best.col, best.direction);
        bounds = expandBounds(bounds, best.row, best.col, best.direction, best.variant.normalized.length);
      } else {
        nextPending.push(word);
      }
    }
    pending = nextPending;
  }

  return { placed, unplaced: pending.map((w) => w.entry) };
}
