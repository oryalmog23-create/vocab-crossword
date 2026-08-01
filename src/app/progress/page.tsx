"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { ResetStatsButton } from "@/components/progress/ResetStatsButton";
import { StatsOverview } from "@/components/progress/StatsOverview";
import { WordListPanel } from "@/components/progress/WordListPanel";
import { useStats } from "@/hooks/useStats";
import { useWordBank } from "@/hooks/useWordBank";
import { barelyPracticedCount, hardestWords, wellLearnedWords } from "@/lib/stats/selectors";

export default function ProgressPage() {
  const router = useRouter();
  const { bank } = useWordBank();
  const { stats, resetAll } = useStats();

  return (
    <div className="flex flex-col gap-4 pb-8">
      <header className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold">התקדמות</h1>
        <ResetStatsButton onConfirm={resetAll} />
      </header>

      <StatsOverview stats={stats} barelyPracticedCount={barelyPracticedCount(bank, stats)} />

      <Button onClick={() => router.push("/practice?mode=hard")} className="self-start">
        תרגל את המילים הקשות
      </Button>

      <WordListPanel
        title="המילים הקשות ביותר"
        words={hardestWords(stats)}
        bank={bank}
        emptyMessage="עדיין אין מספיק נתונים כדי לזהות מילים קשות. המשיכי לתרגל!"
      />

      <WordListPanel
        title="מילים שנלמדו היטב"
        words={wellLearnedWords(stats)}
        bank={bank}
        emptyMessage="עדיין אין מילים שסומנו כ'נלמדו היטב'. המשיכי לתרגל כדי לראות אותן כאן."
      />
    </div>
  );
}
