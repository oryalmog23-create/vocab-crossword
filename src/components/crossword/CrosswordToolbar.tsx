"use client";

import { Button } from "@/components/ui/Button";
import type { DifficultyConfig } from "@/lib/crossword/difficulty";

interface CrosswordToolbarProps {
  difficultyConfig: DifficultyConfig;
  hintsUsed: number;
  onCheckWord: () => void;
  onCheckPuzzle: () => void;
  onHint: () => void;
  onRevealWord: () => void;
  onClear: () => void;
  onNewPuzzle: () => void;
}

export function CrosswordToolbar({
  difficultyConfig,
  hintsUsed,
  onCheckWord,
  onCheckPuzzle,
  onHint,
  onRevealWord,
  onClear,
  onNewPuzzle,
}: CrosswordToolbarProps) {
  const hintsLeft = difficultyConfig.maxHints === null ? null : Math.max(0, difficultyConfig.maxHints - hintsUsed);

  return (
    <div className="flex flex-wrap gap-2">
      {difficultyConfig.checkDuringSolve && (
        <>
          <Button variant="secondary" onClick={onCheckWord}>
            בדוק מילה
          </Button>
          <Button variant="secondary" onClick={onCheckPuzzle}>
            בדוק תשבץ
          </Button>
        </>
      )}
      <Button variant="ghost" onClick={onHint} disabled={hintsLeft === 0}>
        רמז{hintsLeft !== null ? ` (${hintsLeft})` : ""}
      </Button>
      <Button variant="ghost" onClick={onRevealWord}>
        חשוף מילה
      </Button>
      <Button variant="ghost" onClick={onClear}>
        נקה תשבץ
      </Button>
      <Button variant="primary" onClick={onNewPuzzle}>
        תשבץ חדש
      </Button>
      {!difficultyConfig.checkDuringSolve && (
        <Button variant="secondary" onClick={onCheckPuzzle}>
          בדוק תשבץ (סיום)
        </Button>
      )}
    </div>
  );
}
