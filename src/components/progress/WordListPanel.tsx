import type { WordStat } from "@/types/stats";
import type { WordBank } from "@/types/word";

interface WordListPanelProps {
  title: string;
  words: WordStat[];
  bank: WordBank;
  emptyMessage: string;
}

export function WordListPanel({ title, words, bank, emptyMessage }: WordListPanelProps) {
  const byEnglish = new Map(bank.map((w) => [w.english, w]));

  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
      <h2 className="text-lg font-semibold mb-3">{title}</h2>
      {words.length === 0 ? (
        <p className="text-sm text-[var(--foreground)]/70">{emptyMessage}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {words.map((stat) => {
            const entry = byEnglish.get(stat.english);
            return (
              <li key={stat.english} className="flex items-center justify-between gap-2 text-sm">
                <span>
                  <span className="ltr font-medium" lang="en">{stat.english}</span>
                  {entry && <span className="text-[var(--foreground)]/70"> · {entry.hebrew[0]}</span>}
                </span>
                <span className="shrink-0 text-[var(--foreground)]/70">{stat.masteryScore}%</span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
