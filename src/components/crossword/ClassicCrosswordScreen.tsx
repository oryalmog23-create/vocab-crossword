"use client";

import { useEffect, useRef } from "react";
import { CompletionSummary } from "@/components/crossword/CompletionSummary";
import { ClueList } from "@/components/crossword/ClueList";
import { CrosswordGrid } from "@/components/crossword/CrosswordGrid";
import { CrosswordToolbar } from "@/components/crossword/CrosswordToolbar";
import { Button } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";
import { useCrossword } from "@/hooks/useCrossword";
import { DIFFICULTY_LABELS } from "@/lib/crossword/difficulty";
import type { Settings } from "@/types/settings";
import type { WordBank } from "@/types/word";
import type { WordStat } from "@/types/stats";

interface ClassicCrosswordScreenProps {
  bank: WordBank;
  settings: Settings;
  perWordStats: Record<string, WordStat>;
  onWordAttempt: (english: string, correct: boolean) => void;
  onPuzzleComplete: (durationMs: number) => void;
  onHintUsed: () => void;
}

export function ClassicCrosswordScreen({ bank, settings, perWordStats, onWordAttempt, onPuzzleComplete, onHintUsed }: ClassicCrosswordScreenProps) {
  const {
    session,
    difficultyConfig,
    activeWord,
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
    getAlternateAnswers,
  } = useCrossword({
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
      <p className="text-sm text-[var(--foreground)]/70">רמת קושי: {DIFFICULTY_LABELS[settings.difficulty]}</p>

      {session.message && <Toast kind="info">{session.message}</Toast>}

      {!session.grid && !session.message && (
        <Toast kind="error">לא ניתן היה ליצור תשבץ. נסו לשנות את מספר המילים או הקטגוריה.</Toast>
      )}

      {session.grid && session.isComplete && (
        <CompletionSummary
          words={session.grid.words}
          hintsUsed={session.hintsUsed}
          durationMs={(session.completedAt ?? session.startedAt) - session.startedAt}
          getAlternateAnswers={getAlternateAnswers}
          onNewPuzzle={handleNewPuzzle}
        />
      )}

      {session.grid && !session.isComplete && activeWord && (
        <div className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2">
          <Button variant="ghost" onClick={prevWord} aria-label="הגדרה קודמת">
            ‹ הקודם
          </Button>
          <p className="flex-1 text-center text-sm">
            <span className="font-semibold">{activeWord.number}.</span>{" "}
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
          <CrosswordGrid
            grid={session.grid}
            values={session.values}
            status={session.status}
            activeWordId={session.activeWordId}
            activeCell={session.activeCell}
            onSelectCell={selectCell}
            onType={typeLetter}
            onBackspace={backspace}
          />

          <div className="grid grid-cols-2 gap-4">
            <ClueList
              title="מאוזן"
              words={session.grid.words.filter((w) => w.direction === "across")}
              status={session.status}
              activeWordId={session.activeWordId}
              onSelect={selectWord}
            />
            <ClueList
              title="מאונך"
              words={session.grid.words.filter((w) => w.direction === "down")}
              status={session.status}
              activeWordId={session.activeWordId}
              onSelect={selectWord}
            />
          </div>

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
