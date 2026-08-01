"use client";

import { useEffect, useRef } from "react";
import { ArrowwordCompletionSummary } from "@/components/arrowword/ArrowwordCompletionSummary";
import { ArrowwordGrid } from "@/components/arrowword/ArrowwordGrid";
import { CrosswordToolbar } from "@/components/crossword/CrosswordToolbar";
import { Button } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";
import { useArrowword } from "@/hooks/useArrowword";
import { DIFFICULTY_LABELS } from "@/lib/crossword/difficulty";
import type { Settings } from "@/types/settings";
import type { WordBank } from "@/types/word";
import type { WordStat } from "@/types/stats";

interface ArrowwordScreenProps {
  bank: WordBank;
  settings: Settings;
  perWordStats: Record<string, WordStat>;
  onWordAttempt: (english: string, correct: boolean) => void;
  onPuzzleComplete: (durationMs: number) => void;
  onHintUsed: () => void;
}

export function ArrowwordScreen({ bank, settings, perWordStats, onWordAttempt, onPuzzleComplete, onHintUsed }: ArrowwordScreenProps) {
  const {
    session,
    difficultyConfig,
    activeWord,
    progress,
    newPuzzle,
    selectCell,
    selectWord,
    nextWord,
    prevWord,
    typeLetter,
    backspace,
    checkWord,
    checkPuzzle,
    hint,
    revealWord,
    clearPuzzle,
  } = useArrowword({
    wordBank: bank,
    perWordStats,
    onWordAttempt,
    onPuzzleComplete,
    onHintUsed,
  });

  const hasGenerated = useRef(false);
  useEffect(() => {
    if (hasGenerated.current) return;
    hasGenerated.current = true;
    newPuzzle(settings.wordCount, settings.difficulty, settings.category);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleNewPuzzle = () => newPuzzle(settings.wordCount, settings.difficulty, settings.category);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2 text-sm text-[var(--foreground)]/70">
        <p>רמת קושי: {DIFFICULTY_LABELS[settings.difficulty]}</p>
        {session.grid && (
          <p className="font-medium text-[var(--foreground)]">
            {progress.correct}/{progress.total}
          </p>
        )}
      </div>

      {session.message && <Toast kind="info">{session.message}</Toast>}

      {!session.grid && !session.message && (
        <Toast kind="error">לא ניתן היה ליצור תשחץ. נסו לשנות את מספר המילים או הקטגוריה.</Toast>
      )}

      {session.grid && session.isComplete && (
        <ArrowwordCompletionSummary
          words={session.grid.words}
          hintsUsed={session.hintsUsed}
          durationMs={(session.completedAt ?? session.startedAt) - session.startedAt}
          onNewPuzzle={handleNewPuzzle}
        />
      )}

      {session.grid && !session.isComplete && activeWord && (
        <div className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2">
          <Button variant="ghost" onClick={prevWord} aria-label="הגדרה קודמת">
            ‹ הקודם
          </Button>
          <p className="flex-1 text-center text-sm">
            <span className="ltr" lang="en">
              {activeWord.entry.english}
            </span>
          </p>
          <Button variant="ghost" onClick={nextWord} aria-label="הגדרה הבאה">
            הבא ›
          </Button>
        </div>
      )}

      {session.grid && (
        <>
          <ArrowwordGrid
            grid={session.grid}
            values={session.values}
            status={session.status}
            activeWordId={session.activeWordId}
            activeCell={session.activeCell}
            onSelectCell={selectCell}
            onSelectWord={selectWord}
            onType={typeLetter}
            onBackspace={backspace}
          />

          <CrosswordToolbar
            difficultyConfig={difficultyConfig}
            hintsUsed={session.hintsUsed}
            onCheckWord={checkWord}
            onCheckPuzzle={checkPuzzle}
            onHint={hint}
            onRevealWord={revealWord}
            onClear={clearPuzzle}
            onNewPuzzle={handleNewPuzzle}
          />
        </>
      )}
    </div>
  );
}
