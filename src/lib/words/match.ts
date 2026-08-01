import type { WordEntry } from "@/types/word";
import { normalizeHebrew } from "./normalize";

/** Checks a user-typed Hebrew answer against every accepted answer for the entry. Never reads `notes`. */
export function isCorrectAnswer(userInput: string, entry: Pick<WordEntry, "hebrew">): boolean {
  const normalizedInput = normalizeHebrew(userInput);
  if (normalizedInput.length === 0) return false;
  return entry.hebrew.some((answer) => normalizeHebrew(answer) === normalizedInput);
}

/** Returns every accepted Hebrew answer other than the one used as the canonical/grid answer. */
export function alternateAnswers(entry: Pick<WordEntry, "hebrew">, usedAnswer: string): string[] {
  const usedNormalized = normalizeHebrew(usedAnswer);
  return entry.hebrew.filter((answer) => normalizeHebrew(answer) !== usedNormalized);
}
