import type { WordEntry } from "@/types/word";
import { shuffle } from "@/lib/words/select";
import { buildGrid } from "./grid";
import { placeWords, uniqueVariants, type PlacementCandidateWord, type PlacementOutcome } from "./placement";
import type { GenerateCrosswordResult } from "./types";

export interface GenerateCrosswordOptions {
  maxOuterRetries?: number;
}

const DEFAULT_MAX_OUTER_RETRIES = 6;

/**
 * Builds a crossword from the given words, retrying with reshuffled word order
 * up to `maxOuterRetries` times if not everything fits, then falling back to the
 * best (largest) placement found across all attempts.
 */
export function generateCrossword(words: WordEntry[], options: GenerateCrosswordOptions = {}): GenerateCrosswordResult {
  const requestedCount = words.length;

  if (requestedCount === 0) {
    return {
      grid: null,
      placedCount: 0,
      requestedCount: 0,
      skippedWords: [],
      message: "אין מילים זמינות ליצירת תשבץ.",
    };
  }

  const candidateWords: PlacementCandidateWord[] = words
    .map((entry, index) => ({
      id: `w${index}-${entry.english}`,
      entry,
      variants: uniqueVariants(entry.hebrew),
    }))
    .filter((word) => word.variants.length > 0);

  if (candidateWords.length === 0) {
    return {
      grid: null,
      placedCount: 0,
      requestedCount,
      skippedWords: words,
      message: "לא ניתן היה להשתמש באף אחת מהמילים שנבחרו (חסרות תשובות תקינות).",
    };
  }

  const maxOuterRetries = options.maxOuterRetries ?? DEFAULT_MAX_OUTER_RETRIES;
  let best: PlacementOutcome | null = null;

  for (let attempt = 0; attempt < maxOuterRetries; attempt++) {
    const ordered = attempt === 0 ? candidateWords : shuffle(candidateWords);
    const outcome = placeWords(ordered);

    if (!best || outcome.placed.length > best.placed.length) {
      best = outcome;
    }
    if (best.placed.length === candidateWords.length) break;
  }

  if (!best || best.placed.length === 0) {
    return {
      grid: null,
      placedCount: 0,
      requestedCount,
      skippedWords: words,
      message: "לא ניתן היה ליצור תשבץ מהמילים שנבחרו. נסו תשבץ חדש או קבוצת מילים אחרת.",
    };
  }

  const grid = buildGrid(best.placed);
  const placedCount = best.placed.length;
  const skippedWords = best.unplaced;
  const message =
    placedCount < candidateWords.length
      ? `הוצבו ${placedCount} מתוך ${requestedCount} מילים — חלק מהן לא השתלבו יחד בתשבץ. אפשר לנסות תשבץ חדש.`
      : undefined;

  return { grid, placedCount, requestedCount, skippedWords, message };
}
