"use client";

import { useRouter } from "next/navigation";
import { ArrowwordScreen } from "@/components/arrowword/ArrowwordScreen";
import { ClassicCrosswordScreen } from "@/components/crossword/ClassicCrosswordScreen";
import { Button } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";
import { useSettings } from "@/hooks/useSettings";
import { useStats } from "@/hooks/useStats";
import { useWordBank } from "@/hooks/useWordBank";

export default function CrosswordPage() {
  const router = useRouter();
  const { bank, loaded: bankLoaded } = useWordBank();
  const { settings, updateSettings, loaded: settingsLoaded } = useSettings();
  const { stats, recordAttempt, recordHint, recordPuzzle } = useStats();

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

  const isArrow = settings.puzzleStyle === "arrow";

  return (
    <div className="flex flex-col gap-4 pb-8">
      <header className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold">{isArrow ? "תשחץ" : "תשבץ"}</h1>
        <Button variant="ghost" onClick={() => router.push("/")}>
          חזרה לבית
        </Button>
      </header>

      <Button variant="ghost" className="self-start" onClick={() => updateSettings({ puzzleStyle: isArrow ? "numbered" : "arrow" })}>
        עברי ל{isArrow ? "תשבץ עם רשימת הגדרות" : "תשחץ"}
      </Button>

      {isArrow ? (
        <ArrowwordScreen
          key="arrow"
          bank={bank}
          settings={settings}
          perWordStats={stats.perWord}
          onWordAttempt={recordAttempt}
          onPuzzleComplete={recordPuzzle}
          onHintUsed={recordHint}
        />
      ) : (
        <ClassicCrosswordScreen
          key="numbered"
          bank={bank}
          settings={settings}
          perWordStats={stats.perWord}
          onWordAttempt={recordAttempt}
          onPuzzleComplete={recordPuzzle}
          onHintUsed={recordHint}
        />
      )}
    </div>
  );
}
