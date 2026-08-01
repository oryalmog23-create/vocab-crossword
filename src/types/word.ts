export interface WordEntry {
  english: string;
  /** One or more accepted Hebrew answers; the first is the canonical/display form. */
  hebrew: string[];
  category: string;
  /** Optional short explanation. Never part of the required answer. */
  notes?: string;
}

export type WordBank = WordEntry[];

export interface LoadWordBankResult {
  bank: WordBank;
  issues: string[];
}
