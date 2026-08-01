"use client";

import { useEffect, useRef } from "react";
import type { CrosswordGrid as CrosswordGridData } from "@/lib/crossword/types";
import type { CellStatus } from "@/hooks/useCrossword";

interface CrosswordGridProps {
  grid: CrosswordGridData;
  values: string[][];
  status: CellStatus[][];
  activeWordId: string | null;
  activeCell: { row: number; col: number } | null;
  onSelectCell: (row: number, col: number) => void;
  onType: (letter: string) => void;
  onBackspace: () => void;
}

const STATUS_CLASSES: Record<CellStatus, string> = {
  empty: "bg-[var(--surface)] border-[var(--border)]",
  pending: "bg-[var(--pending-bg)] border-[var(--pending-border)]",
  correct: "bg-[var(--success-bg)] border-[var(--success-border)] text-[var(--success-fg)]",
  incorrect: "bg-[var(--error-bg)] border-[var(--error-border)] text-[var(--error-fg)]",
};

const CELL_TRACK = "minmax(30px, 40px)";

export function CrosswordGrid({ grid, values, status, activeWordId, activeCell, onSelectCell, onType, onBackspace }: CrosswordGridProps) {
  const inputRefs = useRef(new Map<string, HTMLInputElement>());

  useEffect(() => {
    if (!activeCell) return;
    const el = inputRefs.current.get(`${activeCell.row},${activeCell.col}`);
    el?.focus();
  }, [activeCell]);

  const activeWordCellKeys = new Set<string>();
  if (activeWordId) {
    const word = grid.words.find((w) => w.id === activeWordId);
    if (word) {
      for (let i = 0; i < word.length; i++) {
        const row = word.direction === "down" ? word.row + i : word.row;
        const col = word.direction === "across" ? word.col + i : word.col;
        activeWordCellKeys.add(`${row},${col}`);
      }
    }
  }

  return (
    <div className="overflow-auto max-w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-2">
      <div
        role="grid"
        aria-label="לוח התשבץ"
        className="grid gap-[2px]"
        style={{
          gridTemplateColumns: `repeat(${grid.width}, ${CELL_TRACK})`,
          gridTemplateRows: `repeat(${grid.height}, ${CELL_TRACK})`,
        }}
        dir="rtl"
      >
        {grid.cells.map((rowCells, row) =>
          rowCells.map((cell, col) => {
            const key = `${row},${col}`;
            const gridPosition = { gridRow: row + 1, gridColumn: col + 1 };

            if (cell.letter === null) {
              return <div key={key} aria-hidden className="aspect-square" style={gridPosition} />;
            }

            const isActiveCell = activeCell?.row === row && activeCell?.col === col;
            const isActiveWord = activeWordCellKeys.has(key);
            const cellStatus = status[row][col];

            return (
              <div key={key} className="relative aspect-square" role="gridcell" style={gridPosition}>
                {cell.number !== undefined && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 right-0.5 text-[9px] leading-none text-[var(--foreground)]/70 select-none pointer-events-none"
                  >
                    {cell.number}
                  </span>
                )}
                <input
                  ref={(el) => {
                    if (el) inputRefs.current.set(key, el);
                    else inputRefs.current.delete(key);
                  }}
                  type="text"
                  inputMode="text"
                  lang="he"
                  dir="rtl"
                  maxLength={2}
                  aria-label={`תא שורה ${row + 1} עמודה ${col + 1}`}
                  value={values[row][col]}
                  onFocus={() => onSelectCell(row, col)}
                  onChange={(e) => {
                    const raw = e.target.value;
                    const last = raw.slice(-1);
                    if (last) onType(last);
                    else onBackspace();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Backspace" && !values[row][col]) {
                      e.preventDefault();
                      onBackspace();
                    }
                  }}
                  className={`w-full h-full text-center text-base sm:text-lg font-semibold border focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] ${
                    STATUS_CLASSES[cellStatus]
                  } ${isActiveCell ? "ring-2 ring-[var(--accent)]" : isActiveWord ? "outline outline-1 outline-[var(--accent)]/40" : ""}`}
                />
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
