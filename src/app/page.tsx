"use client";

import Link from "next/link";
import { NewCrosswordForm } from "@/components/home/NewCrosswordForm";
import { ProgressSummaryCard } from "@/components/home/ProgressSummaryCard";
import { Toast } from "@/components/ui/Toast";
import { useSettings } from "@/hooks/useSettings";
import { useStats } from "@/hooks/useStats";
import { useWordBank } from "@/hooks/useWordBank";
import { categoriesOf } from "@/lib/words/select";

export default function HomePage() {
  const { bank, issues } = useWordBank();
  const { settings, updateSettings } = useSettings();
  const { stats } = useStats();
  const categories = categoriesOf(bank);

  return (
    <div className="flex flex-col gap-6">
      <header className="text-center flex flex-col gap-1">
        <h1 className="text-2xl font-bold">מתא&quot;ם – תשבץ אוצר מילים</h1>
        <p className="text-sm text-[var(--foreground)]/70">
          תרגול אוצר מילים באנגלית-פסיכולוגיה, עם תשבץ שמתחדש בכל פעם מחדש.
        </p>
      </header>

      {bank.length === 0 && (
        <Toast kind="error">
          מאגר המילים ריק כרגע. אפשר להוסיף מילים במסך{" "}
          <Link href="/admin" className="underline">
            ניהול המילים
          </Link>
          .
        </Toast>
      )}

      {issues.length > 0 && (
        <Toast kind="info">שימו לב: {issues.length} רשומות במאגר המילים דולגו בגלל פורמט לא תקין.</Toast>
      )}

      <NewCrosswordForm settings={settings} categories={categories} onChange={updateSettings} />

      <ProgressSummaryCard stats={stats} />

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 flex flex-col gap-3">
        <h2 className="text-lg font-semibold">מצבי תרגול נוספים</h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/practice"
            className="flex-1 text-center rounded-lg border border-[var(--border)] px-4 py-3 font-medium hover:bg-[var(--surface-muted)]"
          >
            תרגול מהיר
          </Link>
          <Link
            href="/flashcards"
            className="flex-1 text-center rounded-lg border border-[var(--border)] px-4 py-3 font-medium hover:bg-[var(--surface-muted)]"
          >
            כרטיסיות
          </Link>
        </div>
      </section>
    </div>
  );
}
