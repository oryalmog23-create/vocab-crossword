import { z } from "zod";
import type { LoadWordBankResult, WordBank, WordEntry } from "@/types/word";

const wordEntrySchema = z.object({
  english: z.string().trim().min(1),
  hebrew: z.array(z.string().trim().min(1)).min(1),
  crosswordAnswers: z.array(z.string().trim().min(1)).min(1).optional(),
  category: z.string().trim().min(1).default("כללי"),
  notes: z.string().trim().min(1).optional(),
});

/**
 * Parses raw, possibly-untrusted JSON into a usable word bank.
 * Never throws: invalid entries are dropped and reported in `issues`,
 * duplicate `english` keys (case-insensitive) keep only the first occurrence.
 */
export function loadWordBank(raw: unknown): LoadWordBankResult {
  const issues: string[] = [];

  if (!Array.isArray(raw)) {
    return { bank: [], issues: ["הקלט חייב להיות מערך (Array) של מילים."] };
  }

  const seen = new Set<string>();
  const bank: WordBank = [];

  raw.forEach((item, index) => {
    const result = wordEntrySchema.safeParse(item);
    if (!result.success) {
      issues.push(`פריט מספר ${index + 1} לא תקין ונדחה: ${result.error.issues[0]?.message ?? "פורמט שגוי"}`);
      return;
    }

    const entry: WordEntry = result.data;
    const key = entry.english.toLowerCase();
    if (seen.has(key)) {
      issues.push(`המילה "${entry.english}" מופיעה יותר מפעם אחת — נשמר המופע הראשון בלבד.`);
      return;
    }
    seen.add(key);
    bank.push(entry);
  });

  return { bank, issues };
}

export function serializeWordBank(bank: WordBank): string {
  return JSON.stringify(bank, null, 2);
}
