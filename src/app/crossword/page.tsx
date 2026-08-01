"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { CompletionSummary } from "@/components/crossword/CompletionSummary";
import { ClueList } from "@/components/crossword/ClueList";
import { CrosswordGrid } from "@/components/crossword/CrosswordGrid";
import { CrosswordToolbar } from "@/components/crossword/CrosswordToolbar";
import { Button } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";
import { useCrossword } from "@/hooks/useCrossword";
import { useSettings } from "@/hooks/useSettings";
import { useStats } from "@/hooks/useStats";
import { useWordBank } from "@/hooks/useWordBank";
import { DIFFICULTY_LABELS } from "@/lib/crossword/difficulty";

export default function CrosswordPage() {
  const router = useRouter();
  const { bank, loaded: bankLoaded } = useWordBank();
  const { settings, updateSettings, loaded: settingsLoaded } = useSettings();
  const { stats, recordAttempt, recordHint, recordPuzzle } = useStats();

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
    perWordStats: stats.perWord,
    onWordAttempt: recordAttempt,
    onPuzzleComplete: recordPuzzle,
    onHintUsed: recordHint,
  });

  const hasGenerated = useRef(false);

  useEffect(() => {
    if (!bankLoaded || !settingsLoaded || hasGenerated.current) return;
    hasGenerated.current = true;
    newPuzzle(settings.wordCount, settings.difficulty, settings.category);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bankLoaded, settingsLoaded]);

  const handleNewPuzzle = () => newPuzzle(settings.wordCount, settings.difficulty, settings.category);

  if (!bankLoaded || !settingsLoaded) {
    return <p className="text-center text-sm text-[var(--foreground)]/70 py-8">טוען...</p>;
  }

  if (bank.length === 0) {
    return (
      <Toast kind="error">
        אין מילים במאגר. אפשר להוסיף מילים במסך ניהול המילים ואז לחזור לכאן.
      </Toast>
    );
  }

  return (
    <div className="flex flex-col gap-4 pb-8">
      <header className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold">{settings.puzzleStyle === "arrow" ? "תשחץ" : "תשבץ"}</h1>
        <Button variant="ghost" onClick={() => router.push("/")}>
          חזרה לבית
        </Button>
      </header>

      <div className="flex items-center justify-between gap-2 text-sm text-[var(--foreground)]/70">
        <p>רמת קושי: {DIFFICULTY_LABELS[settings.difficulty]}</p>
        <Button
          variant="ghost"
          onClick={() => updateSettings({ puzzleStyle: settings.puzzleStyle === "arrow" ? "numbered" : "arrow" })}
        >
          עברי ל{settings.puzzleStyle === "arrow" ? "תשבץ עם רשימת הגדרות" : "תשחץ"}
        </Button>
      </div>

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
            {settings.puzzleStyle === "numbered" && <span className="font-semibold">{activeWord.number}.</span>}{" "}
            <span className="ltr" lang="en">{activeWord.entry.english}</span>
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
            puzzleStyle={settings.puzzleStyle}
            onSelectCell={selectCell}
            onSelectWord={selectWord}
            onType={typeLetter}
            onBackspace={backspace}
          />

          {settings.puzzleStyle === "numbered" && (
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
          )}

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
