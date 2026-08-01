import type { WordBank, WordEntry } from "@/types/word";

export function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Picks up to `count` distinct words from the bank, optionally filtered by category.
 * Never returns duplicates and never throws on an empty/short bank — it simply
 * returns as many words as are available.
 */
export function pickRandomWords(
  bank: WordBank,
  count: number,
  category: string = "all"
): WordEntry[] {
  const pool = category === "all" ? bank : bank.filter((w) => w.category === category);
  const shuffled = shuffle(pool);
  return shuffled.slice(0, Math.max(0, count));
}

export function categoriesOf(bank: WordBank): string[] {
  const set = new Set(bank.map((w) => w.category));
  return Array.from(set).sort((a, b) => a.localeCompare(b, "he"));
}
