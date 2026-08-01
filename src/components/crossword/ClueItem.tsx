"use client";

import type { PlacedWord } from "@/lib/crossword/types";

interface ClueItemProps {
  word: PlacedWord;
  isActive: boolean;
  isSolved: boolean;
  onSelect: (wordId: string) => void;
}

export function ClueItem({ word, isActive, isSolved, onSelect }: ClueItemProps) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(word.id)}
        aria-current={isActive ? "true" : undefined}
        className={`w-full text-right rounded-lg px-3 py-2 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] ${
          isActive
            ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
            : "hover:bg-[var(--surface-muted)]"
        } ${isSolved ? "line-through opacity-60" : ""}`}
      >
        <span className="font-semibold ms-1">{word.number}.</span>{" "}
        <span className="ltr" lang="en">{word.entry.english}</span>
      </button>
    </li>
  );
}
