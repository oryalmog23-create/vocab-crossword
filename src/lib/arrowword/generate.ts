import { crosswordAnswerCandidates, type WordEntry } from "@/types/word";
import { shuffle } from "@/lib/words/select";
import { buildArrowwordGrid } from "./grid";
import { placeWords, toPlacementCandidate, type PlacementCandidateWord, type PlacementOutcome } from "./placement";
import type { GenerateArrowwordResult } from "./types";

export interface GenerateArrowwordOptions {
  maxOuterRetries?: number;
}

const DEFAULT_MAX_OUTER_RETRIES = 6;

/**
 * Builds an arrowword (Swedish-style crossword) from the given words: each word gets
 * exactly one fixed Hebrew answer (the first `crosswordAnswers` entry, falling back to
 * the first accepted `hebrew` answer) for the whole board, retries with reshuffled word
 * order up to `maxOuterRetries` times if not everything fits, then falls back to the
 * best (largest) placement found across all attempts.
 */
export function generateArrowword(words: WordEntry[], options: GenerateArrowwordOptions = {}): GenerateArrowwordResult {
  const requestedCount = words.length;

  if (requestedCount === 0) {
    return {
      grid: null,
      placedCount: 0,
      requestedCount: 0,
      skippedWords: [],
      message: "אין מילים זמינות ליצירת תשחץ.",
    };
  }

  const candidateWords: PlacementCandidateWord[] = words
    .map((entry, index) => {
      const [hebrewAnswer] = crosswordAnswerCandidates(entry);
      return hebrewAnswer ? toPlacementCandidate(`a${index}-${entry.english}`, entry, hebrewAnswer) : null;
    })
    .filter((word): word is PlacementCandidateWord => word !== null);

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
      message: "לא ניתן היה ליצור תשחץ מהמילים שנבחרו. נסו תשחץ חדש או קבוצת מילים אחרת.",
    };
  }

  const grid = buildArrowwordGrid(best.placed);
  const placedCount = best.placed.length;
  const skippedWords = best.unplaced;
  const message =
    placedCount < candidateWords.length
      ? `הוצבו ${placedCount} מתוך ${requestedCount} מילים — חלק מהן לא השתלבו יחד בתשחץ. אפשר לנסות תשחץ חדש.`
      : undefined;

  return { grid, placedCount, requestedCount, skippedWords, message };
}
