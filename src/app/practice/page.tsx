"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PracticeCard, type PracticeFeedback } from "@/components/practice/PracticeCard";
import { Toast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { usePracticeQueue } from "@/hooks/usePracticeQueue";
import { useStats } from "@/hooks/useStats";
import { useWordBank } from "@/hooks/useWordBank";
import { isCorrectAnswer } from "@/lib/words/match";
import { hardestWords } from "@/lib/stats/selectors";

function PracticePageInner() {
  const searchParams = useSearchParams();
  const isHardMode = searchParams.get("mode") === "hard";

  const { bank, loaded: bankLoaded } = useWordBank();
  const { stats, recordAttempt } = useStats();

  const pool = useMemo(() => {
    if (!isHardMode) return bank;
    const hardEnglish = new Set(hardestWords(stats, 30).map((w) => w.english));
    const filtered = bank.filter((w) => hardEnglish.has(w.english));
    return filtered.length > 0 ? filtered : bank;
  }, [bank, isHardMode, stats]);

  const { current, refill, advance, total, index } = usePracticeQueue({ wordBank: pool, perWordStats: stats.perWord });
  const [value, setValue] = useState("");
  const [feedback, setFeedback] = useState<PracticeFeedback | null>(null);

  useEffect(() => {
    if (bankLoaded && pool.length > 0) refill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bankLoaded, pool]);

  const handleSubmit = () => {
    if (!current) return;
    const correct = isCorrectAnswer(value, current);
    recordAttempt(current.english, correct);
    setFeedback({ correct, correctAnswers: current.hebrew });
  };

  const handleNext = () => {
    setValue("");
    setFeedback(null);
    advance();
  };

  if (!bankLoaded) {
    return <p className="text-center text-sm text-[var(--foreground)]/70 py-8">טוען...</p>;
  }

  if (pool.length === 0) {
    return <Toast kind="error">אין מילים זמינות לתרגול. הוסיפו מילים במסך ניהול המילים.</Toast>;
  }

  return (
    <div className="flex flex-col gap-4 pb-8">
      <header className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold">תרגול מהיר{isHardMode ? " – מילים קשות" : ""}</h1>
        <p className="text-sm text-[var(--foreground)]/70">
          {Math.min(index + 1, total)}/{total}
        </p>
      </header>

      {current ? (
        <PracticeCard
          entry={current}
          value={value}
          feedback={feedback}
          onChange={setValue}
          onSubmit={handleSubmit}
          onNext={handleNext}
        />
      ) : (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center flex flex-col gap-3">
          <p>סיימת את סבב התרגול!</p>
          <Button onClick={() => refill()} className="self-center">
            סבב נוסף
          </Button>
        </div>
      )}
    </div>
  );
}

export default function PracticePage() {
  return (
    <Suspense fallback={<p className="text-center text-sm text-[var(--foreground)]/70 py-8">טוען...</p>}>
      <PracticePageInner />
    </Suspense>
  );
}
