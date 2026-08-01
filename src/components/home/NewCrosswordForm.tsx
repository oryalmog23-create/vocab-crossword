"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { DIFFICULTY_LABELS } from "@/lib/crossword/difficulty";
import { PUZZLE_STYLE_LABELS, WORD_COUNT_PRESETS, type Difficulty, type PuzzleStyle, type Settings } from "@/types/settings";

interface NewCrosswordFormProps {
  settings: Settings;
  categories: string[];
  onChange: (patch: Partial<Settings>) => void;
}

function isPresetCount(count: number): boolean {
  return WORD_COUNT_PRESETS.includes(count as (typeof WORD_COUNT_PRESETS)[number]);
}

export function NewCrosswordForm({ settings, categories, onChange }: NewCrosswordFormProps) {
  const router = useRouter();
  // Tracked separately from `settings.wordCount`: picking "custom" shouldn't flip back
  // to a preset just because the typed number happens to match one (e.g. the default 8).
  const [mode, setMode] = useState<"preset" | "custom">(isPresetCount(settings.wordCount) ? "preset" : "custom");
  const [customCount, setCustomCount] = useState(String(settings.wordCount));

  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 flex flex-col gap-4">
      <h2 className="text-lg font-semibold">תשבץ חדש</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Select
          id="word-count"
          label="מספר מילים"
          value={mode === "custom" ? "custom" : String(settings.wordCount)}
          onChange={(e) => {
            const value = e.target.value;
            if (value === "custom") {
              setMode("custom");
              const parsed = Number(customCount);
              onChange({ wordCount: Number.isFinite(parsed) && parsed > 0 ? parsed : 20 });
              return;
            }
            setMode("preset");
            onChange({ wordCount: Number(value) });
          }}
        >
          {WORD_COUNT_PRESETS.map((count) => (
            <option key={count} value={count}>
              {count}
            </option>
          ))}
          <option value="custom">מותאם אישית</option>
        </Select>

        {mode === "custom" && (
          <label htmlFor="custom-count" className="flex flex-col gap-1 text-sm">
            <span className="font-medium">מספר מילים מותאם</span>
            <input
              id="custom-count"
              type="number"
              min={3}
              max={40}
              inputMode="numeric"
              value={customCount}
              onChange={(e) => {
                setCustomCount(e.target.value);
                const parsed = Number(e.target.value);
                if (Number.isFinite(parsed) && parsed > 0) onChange({ wordCount: parsed });
              }}
              className="min-h-11 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
            />
          </label>
        )}

        <Select
          id="difficulty"
          label="רמת קושי"
          value={settings.difficulty}
          onChange={(e) => onChange({ difficulty: e.target.value as Difficulty })}
        >
          {(Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map((level) => (
            <option key={level} value={level}>
              {DIFFICULTY_LABELS[level]}
            </option>
          ))}
        </Select>

        <Select
          id="puzzle-style"
          label="סוג הפאזל"
          value={settings.puzzleStyle}
          onChange={(e) => onChange({ puzzleStyle: e.target.value as PuzzleStyle })}
        >
          {(Object.keys(PUZZLE_STYLE_LABELS) as PuzzleStyle[]).map((style) => (
            <option key={style} value={style}>
              {PUZZLE_STYLE_LABELS[style]}
            </option>
          ))}
        </Select>

        <Select
          id="category"
          label="קטגוריה"
          value={settings.category}
          onChange={(e) => onChange({ category: e.target.value })}
        >
          <option value="all">כל הקטגוריות</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </Select>
      </div>

      <Button onClick={() => router.push("/crossword")} className="w-full sm:w-auto">
        התחילי תשבץ
      </Button>
    </section>
  );
}
