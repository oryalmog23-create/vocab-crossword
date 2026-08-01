"use client";

import { Button } from "@/components/ui/Button";
import type { PlacedWord } from "@/lib/crossword/types";

interface CompletionSummaryProps {
  words: PlacedWord[];
  hintsUsed: number;
  durationMs: number;
  getAlternateAnswers: (word: PlacedWord) => string[];
  onNewPuzzle: () => void;
}

function formatDuration(ms: number): string {
  const totalSeconds = Math.round(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return minutes > 0 ? `${minutes}:${String(seconds).padStart(2, "0")} דקות` : `${seconds} שניות`;
}

export function CompletionSummary({ words, hintsUsed, durationMs, getAlternateAnswers, onNewPuzzle }: CompletionSummaryProps) {
  return (
    <div className="rounded-xl border border-[var(--success-border)] bg-[var(--success-bg)] p-4 sm:p-6 flex flex-col gap-4">
      <h2 className="text-lg font-semibold text-[var(--success-fg)]">כל הכבוד! השלמת את התשבץ 🎉</h2>
      <p className="text-sm text-[var(--success-fg)]">
        זמן: {formatDuration(durationMs)} · רמזים בשימוש: {hintsUsed}
      </p>

      <ul className="flex flex-col gap-1 text-sm">
        {[...words]
          .sort((a, b) => a.number - b.number)
          .map((word) => {
            const alternates = getAlternateAnswers(word);
            return (
              <li key={word.id} className="flex flex-wrap gap-1">
                <span className="ltr font-medium" lang="en">{word.entry.english}</span>
                <span>—</span>
                <span>{word.answer}</span>
                {alternates.length > 0 && (
                  <span className="text-[var(--foreground)]/70">(גם: {alternates.join(", ")})</span>
                )}
              </li>
            );
          })}
      </ul>

      <Button onClick={onNewPuzzle} className="self-start">
        תשבץ חדש
      </Button>
    </div>
  );
}
