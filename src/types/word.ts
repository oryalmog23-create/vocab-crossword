export interface WordEntry {
  english: string;
  /** One or more accepted Hebrew answers; the first is the canonical/display form. */
  hebrew: string[];
  /**
   * Hebrew answer(s) suitable for grid placement (single contiguous word, no punctuation).
   * A puzzle picks exactly one of these as the fixed grid answer for that word — never a
   * mix of different-length translations within the same board. Falls back to `hebrew`
   * when omitted, so existing word banks work unchanged.
   */
  crosswordAnswers?: string[];
  category: string;
  /** Optional short explanation. Never part of the required answer. */
  notes?: string;
}

/** The Hebrew answer candidates usable for crossword/arrowword grid placement. */
export function crosswordAnswerCandidates(entry: WordEntry): string[] {
  return entry.crosswordAnswers && entry.crosswordAnswers.length > 0 ? entry.crosswordAnswers : entry.hebrew;
}

export type WordBank = WordEntry[];

export interface LoadWordBankResult {
  bank: WordBank;
  issues: string[];
}
