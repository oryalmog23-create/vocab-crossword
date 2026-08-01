"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import type { WordEntry } from "@/types/word";

export interface PracticeFeedback {
  correct: boolean;
  correctAnswers: string[];
}

interface PracticeCardProps {
  entry: WordEntry;
  value: string;
  feedback: PracticeFeedback | null;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onNext: () => void;
}

export function PracticeCard({ entry, value, feedback, onChange, onSubmit, onNext }: PracticeCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, [entry.english]);

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 flex flex-col gap-4">
      <p className="text-xs text-[var(--foreground)]/60">{entry.category}</p>
      <p className="ltr text-2xl font-bold text-center" lang="en">{entry.english}</p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (feedback) onNext();
          else onSubmit();
        }}
        className="flex flex-col gap-3"
      >
        <label htmlFor="practice-answer" className="sr-only">
          תרגום לעברית
        </label>
        <input
          ref={inputRef}
          id="practice-answer"
          type="text"
          dir="rtl"
          lang="he"
          disabled={feedback !== null}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="הקלד/י את התרגום בעברית..."
          className="min-h-12 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-lg text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        />

        {feedback && (
          <div
            role="status"
            className={`rounded-lg border px-3 py-2 text-sm text-center ${
              feedback.correct
                ? "bg-[var(--success-bg)] text-[var(--success-fg)] border-[var(--success-border)]"
                : "bg-[var(--error-bg)] text-[var(--error-fg)] border-[var(--error-border)]"
            }`}
          >
            {feedback.correct ? "נכון מאוד!" : `לא בדיוק. התשובה הנכונה: ${feedback.correctAnswers.join(", ")}`}
          </div>
        )}

        <Button type="submit">{feedback ? "המילה הבאה" : "בדוק"}</Button>
      </form>
    </div>
  );
}
