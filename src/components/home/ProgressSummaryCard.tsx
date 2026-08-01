import Link from "next/link";
import { overallSuccessRate } from "@/lib/stats/selectors";
import type { GlobalStats } from "@/types/stats";

interface ProgressSummaryCardProps {
  stats: GlobalStats;
}

export function ProgressSummaryCard({ stats }: ProgressSummaryCardProps) {
  const rate = overallSuccessRate(stats);

  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 flex flex-col gap-3">
      <h2 className="text-lg font-semibold">ההתקדמות שלך</h2>
      <div className="grid grid-cols-3 gap-3 text-center">
        <div>
          <p className="text-2xl font-bold text-[var(--accent)]">{rate}%</p>
          <p className="text-xs text-[var(--foreground)]/70">אחוז הצלחה</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-[var(--accent)]">{stats.puzzlesCompleted}</p>
          <p className="text-xs text-[var(--foreground)]/70">תשבצים הושלמו</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-[var(--accent)]">{stats.practiceDaysStreak.current}</p>
          <p className="text-xs text-[var(--foreground)]/70">רצף ימים</p>
        </div>
      </div>
      <Link href="/progress" className="text-sm text-[var(--accent)] underline underline-offset-2 self-start">
        לצפייה בהתקדמות המלאה
      </Link>
    </section>
  );
}
