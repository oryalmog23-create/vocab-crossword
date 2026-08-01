"use client";

import { Button } from "@/components/ui/Button";
import type { AnswerWord } from "@/lib/arrowword/types";

interface ArrowwordCompletionSummaryProps {
  words: AnswerWord[];
  hintsUsed: number;
  durationMs: number;
  onNewPuzzle: () => void;
}

function formatDuration(ms: number): string {
  const totalSeconds = Math.round(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return minutes > 0 ? `${minutes}:${String(seconds).padStart(2, "0")} דקות` : `${seconds} שניות`;
}

export function ArrowwordCompletionSummary({ words, hintsUsed, durationMs, onNewPuzzle }: ArrowwordCompletionSummaryProps) {
  return (
    <div className="rounded-xl border border-[var(--success-border)] bg-[var(--success-bg)] p-4 sm:p-6 flex flex-col gap-4">
      <h2 className="text-lg font-semibold text-[var(--success-fg)]">כל הכבוד! השלמת את התשחץ 🎉</h2>
      <p className="text-sm text-[var(--success-fg)]">
        זמן: {formatDuration(durationMs)} · רמזים בשימוש: {hintsUsed}
      </p>

      <ul className="flex flex-col gap-1 text-sm">
        {[...words]
          .sort((a, b) => a.clueRow - b.clueRow || a.clueCol - b.clueCol)
          .map((word) => (
            <li key={word.id} className="flex flex-wrap gap-1">
              <span className="ltr font-medium" lang="en">
                {word.entry.english}
              </span>
              <span>—</span>
              <span>{word.answer}</span>
            </li>
          ))}
      </ul>

      <Button onClick={onNewPuzzle} className="self-start">
        תשחץ חדש
      </Button>
    </div>
  );
}
