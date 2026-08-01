import { averagePuzzleTimeMs, overallSuccessRate } from "@/lib/stats/selectors";
import type { GlobalStats } from "@/types/stats";

interface StatsOverviewProps {
  stats: GlobalStats;
  barelyPracticedCount: number;
}

function formatMs(ms: number): string {
  if (ms === 0) return "-";
  const seconds = Math.round(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return minutes > 0 ? `${minutes}:${String(rest).padStart(2, "0")}` : `${rest} שנ׳`;
}

const TILES: { key: keyof GlobalStats | "successRate" | "avgTime" | "barelyPracticed"; label: string }[] = [
  { key: "successRate", label: "אחוז הצלחה" },
  { key: "puzzlesCompleted", label: "תשבצים הושלמו" },
  { key: "wordsSolvedCorrectly", label: "מילים נכונות" },
  { key: "mistakeCount", label: "טעויות" },
  { key: "hintsUsed", label: "רמזים בשימוש" },
  { key: "avgTime", label: "זמן ממוצע לתשבץ" },
  { key: "barelyPracticed", label: "מילים שכמעט לא תורגלו" },
];

export function StatsOverview({ stats, barelyPracticedCount }: StatsOverviewProps) {
  const values: Record<string, string | number> = {
    successRate: `${overallSuccessRate(stats)}%`,
    puzzlesCompleted: stats.puzzlesCompleted,
    wordsSolvedCorrectly: stats.wordsSolvedCorrectly,
    mistakeCount: stats.mistakeCount,
    hintsUsed: stats.hintsUsed,
    avgTime: formatMs(averagePuzzleTimeMs(stats)),
    barelyPracticed: barelyPracticedCount,
  };

  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
      <h2 className="text-lg font-semibold mb-3">סיכום כללי</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {TILES.map((tile) => (
          <div key={tile.key} className="rounded-lg bg-[var(--surface-muted)] p-3 text-center">
            <p className="text-xl font-bold text-[var(--accent)]">{values[tile.key]}</p>
            <p className="text-xs text-[var(--foreground)]/70">{tile.label}</p>
          </div>
        ))}
        <div className="rounded-lg bg-[var(--surface-muted)] p-3 text-center">
          <p className="text-xl font-bold text-[var(--accent)]">{stats.practiceDaysStreak.current}</p>
          <p className="text-xs text-[var(--foreground)]/70">רצף ימי תרגול (שיא: {stats.practiceDaysStreak.longest})</p>
        </div>
      </div>
    </section>
  );
}
