"use client";

import type { PlacedWord } from "@/lib/crossword/types";
import type { CellStatus } from "@/hooks/useCrossword";
import { ClueItem } from "./ClueItem";

interface ClueListProps {
  title: string;
  words: PlacedWord[];
  status: CellStatus[][];
  activeWordId: string | null;
  onSelect: (wordId: string) => void;
}

function isWordSolved(word: PlacedWord, status: CellStatus[][]): boolean {
  for (let i = 0; i < word.length; i++) {
    const row = word.direction === "down" ? word.row + i : word.row;
    const col = word.direction === "across" ? word.col + i : word.col;
    if (status[row][col] !== "correct") return false;
  }
  return true;
}

export function ClueList({ title, words, status, activeWordId, onSelect }: ClueListProps) {
  if (words.length === 0) return null;

  return (
    <div>
      <h3 className="text-sm font-semibold text-[var(--foreground)]/70 mb-1">{title}</h3>
      <ul className="flex flex-col gap-0.5">
        {[...words]
          .sort((a, b) => a.number - b.number)
          .map((word) => (
            <ClueItem
              key={word.id}
              word={word}
              isActive={word.id === activeWordId}
              isSolved={isWordSolved(word, status)}
              onSelect={onSelect}
            />
          ))}
      </ul>
    </div>
  );
}
