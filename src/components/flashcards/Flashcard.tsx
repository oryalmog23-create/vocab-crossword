"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import type { WordEntry } from "@/types/word";

export type FlashcardOutcome = "knew" | "almost" | "didNotKnow";

interface FlashcardProps {
  entry: WordEntry;
  onAnswer: (outcome: FlashcardOutcome) => void;
}

/** Mount a fresh instance per word (parent should pass `key={entry.english}`) so flip state resets naturally. */
export function Flashcard({ entry, onAnswer }: FlashcardProps) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-label={flipped ? "הצג את המילה באנגלית" : "הצג את התרגום לעברית"}
        className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center min-h-40 flex items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
      >
        {flipped ? (
          <span className="text-2xl font-bold">{entry.hebrew[0]}</span>
        ) : (
          <span className="ltr text-2xl font-bold" lang="en">{entry.english}</span>
        )}
      </button>
      <p className="text-center text-xs text-[var(--foreground)]/60">לחצי על הכרטיסייה כדי להפוך אותה</p>

      <div className="grid grid-cols-3 gap-2">
        <Button variant="danger" onClick={() => onAnswer("didNotKnow")}>
          לא ידעתי
        </Button>
        <Button variant="secondary" onClick={() => onAnswer("almost")}>
          כמעט
        </Button>
        <Button variant="primary" onClick={() => onAnswer("knew")}>
          ידעתי
        </Button>
      </div>
    </div>
  );
}
