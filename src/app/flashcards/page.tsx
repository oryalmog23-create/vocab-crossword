"use client";

import { useEffect } from "react";
import { Flashcard, type FlashcardOutcome } from "@/components/flashcards/Flashcard";
import { Button } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";
import { usePracticeQueue } from "@/hooks/usePracticeQueue";
import { useStats } from "@/hooks/useStats";
import { useWordBank } from "@/hooks/useWordBank";

export default function FlashcardsPage() {
  const { bank, loaded: bankLoaded } = useWordBank();
  const { stats, recordAttempt } = useStats();
  const { current, refill, advance, total, index } = usePracticeQueue({ wordBank: bank, perWordStats: stats.perWord });

  useEffect(() => {
    if (bankLoaded && bank.length > 0) refill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bankLoaded, bank]);

  const handleAnswer = (outcome: FlashcardOutcome) => {
    if (!current) return;
    if (outcome !== "almost") {
      recordAttempt(current.english, outcome === "knew");
    }
    advance();
  };

  if (!bankLoaded) {
    return <p className="text-center text-sm text-[var(--foreground)]/70 py-8">טוען...</p>;
  }

  if (bank.length === 0) {
    return <Toast kind="error">אין מילים זמינות. הוסיפו מילים במסך ניהול המילים.</Toast>;
  }

  return (
    <div className="flex flex-col gap-4 pb-8">
      <header className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold">כרטיסיות</h1>
        <p className="text-sm text-[var(--foreground)]/70">
          {Math.min(index + 1, total)}/{total}
        </p>
      </header>

      {current ? (
        <Flashcard key={current.english} entry={current} onAnswer={handleAnswer} />
      ) : (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center flex flex-col gap-3">
          <p>סיימת את חבילת הכרטיסיות!</p>
          <Button onClick={() => refill()} className="self-center">
            חבילה נוספת
          </Button>
        </div>
      )}
    </div>
  );
}
