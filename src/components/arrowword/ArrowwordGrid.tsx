"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { ArrowwordGrid as ArrowwordGridData, Direction } from "@/lib/arrowword/types";
import type { CellStatus } from "@/hooks/useArrowword";

interface ArrowwordGridProps {
  grid: ArrowwordGridData;
  values: string[][];
  status: CellStatus[][];
  activeWordId: string | null;
  activeCell: { row: number; col: number } | null;
  onSelectCell: (row: number, col: number) => void;
  onSelectWord: (wordId: string) => void;
  onType: (letter: string) => void;
  onBackspace: () => void;
}

const STATUS_CLASSES: Record<CellStatus, string> = {
  empty: "bg-[var(--surface)] border-[var(--border)]",
  pending: "bg-[var(--pending-bg)] border-[var(--pending-border)]",
  correct: "bg-[var(--success-bg)] border-[var(--success-border)] text-[var(--success-fg)]",
  incorrect: "bg-[var(--error-bg)] border-[var(--error-border)] text-[var(--error-fg)]",
};

/** Mobile-first, scales up slightly on wider screens without ever becoming huge. */
const CELL_SIZE = "clamp(40px, 8vw, 60px)";

/** Shrinks the font (and allows a 3rd wrapped line) as the clue text gets longer, so even
 * the longest English words in the bank stay fully readable instead of being cut off. */
function clueTextStyle(text: string): CSSProperties {
  const len = text.length;
  const fontSize = len <= 6 ? 10 : len <= 9 ? 9 : len <= 12 ? 8 : 7;
  const lineClamp = len <= 6 ? 2 : 3;
  return {
    fontSize,
    lineHeight: 1.15,
    display: "-webkit-box",
    WebkitLineClamp: lineClamp,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
  };
}

/** A small graphic arrow (not a text glyph, so it's immune to RTL bidi-mirroring) showing
 * which way the answer continues from a clue cell. */
function ArrowIcon({ direction }: { direction: Direction }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 10 10"
      className={`absolute h-2.5 w-2.5 fill-current text-[var(--clue-fg)] ${
        direction === "left" ? "left-0.5 top-1/2 -translate-y-1/2" : "bottom-0.5 left-1/2 -translate-x-1/2"
      }`}
    >
      {direction === "left" ? <polygon points="8,1 2,5 8,9" /> : <polygon points="1,2 9,2 5,8" />}
    </svg>
  );
}

export function ArrowwordGrid({ grid, values, status, activeWordId, activeCell, onSelectCell, onSelectWord, onType, onBackspace }: ArrowwordGridProps) {
  const inputRefs = useRef(new Map<string, HTMLInputElement>());

  useEffect(() => {
    if (!activeCell) return;
    const el = inputRefs.current.get(`${activeCell.row},${activeCell.col}`);
    el?.focus();
  }, [activeCell]);

  const activeWordCellKeys = new Set<string>();
  let activeClueKey: string | null = null;
  if (activeWordId) {
    const word = grid.words.find((w) => w.id === activeWordId);
    if (word) {
      activeClueKey = `${word.clueRow},${word.clueCol}`;
      for (let i = 0; i < word.length; i++) {
        const row = word.direction === "down" ? word.row + i : word.row;
        const col = word.direction === "left" ? word.col + i : word.col;
        activeWordCellKeys.add(`${row},${col}`);
      }
    }
  }

  return (
    <div className="overflow-auto max-w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-1.5">
      <div
        role="grid"
        aria-label="לוח התשחץ"
        className="grid gap-[2px]"
        style={{
          gridTemplateColumns: `repeat(${grid.width}, ${CELL_SIZE})`,
          gridTemplateRows: `repeat(${grid.height}, ${CELL_SIZE})`,
        }}
        dir="rtl"
      >
        {grid.cells.map((rowCells, row) =>
          rowCells.map((cell, col) => {
            const key = `${row},${col}`;
            const gridPosition = { gridRow: row + 1, gridColumn: col + 1 };

            if (cell.type === "blocked") {
              return <div key={key} aria-hidden style={gridPosition} />;
            }

            if (cell.type === "clue") {
              const isActive = key === activeClueKey;
              return (
                <button
                  key={key}
                  type="button"
                  lang="en"
                  dir="ltr"
                  onClick={() => onSelectWord(cell.answerId)}
                  aria-label={`עבור להגדרה: ${cell.english}`}
                  style={gridPosition}
                  className={`relative flex min-w-0 items-center justify-center overflow-hidden border px-0.5 py-0.5 text-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] ${
                    cell.direction === "left" ? "pl-3" : "pb-3"
                  } ${isActive ? "bg-[var(--accent)] text-[var(--accent-foreground)] border-[var(--accent)]" : "bg-[var(--clue-bg)] text-[var(--clue-fg)] border-[var(--clue-border)] hover:brightness-95"}`}
                >
                  <span className="min-w-0 break-words font-medium [overflow-wrap:anywhere]" style={clueTextStyle(cell.english)}>
                    {cell.english}
                  </span>
                  <ArrowIcon direction={cell.direction} />
                </button>
              );
            }

            // cell.type === "answer"
            const isActiveCell = activeCell?.row === row && activeCell?.col === col;
            const isActiveWord = activeWordCellKeys.has(key);
            const cellStatus = status[row]?.[col] ?? "empty";

            return (
              <input
                key={key}
                ref={(el) => {
                  if (el) inputRefs.current.set(key, el);
                  else inputRefs.current.delete(key);
                }}
                type="text"
                inputMode="text"
                lang="he"
                dir="rtl"
                maxLength={2}
                role="gridcell"
                aria-label={`תא שורה ${row + 1} עמודה ${col + 1}`}
                value={values[row]?.[col] ?? ""}
                onFocus={() => onSelectCell(row, col)}
                onClick={() => onSelectCell(row, col)}
                onChange={(e) => {
                  const raw = e.target.value;
                  const last = raw.slice(-1);
                  if (last) onType(last);
                  else onBackspace();
                }}
                onKeyDown={(e) => {
                  if (e.key === "Backspace" && !(values[row]?.[col] ?? "")) {
                    e.preventDefault();
                    onBackspace();
                  }
                }}
                style={gridPosition}
                className={`w-full h-full text-center text-base sm:text-lg font-semibold border focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] ${
                  STATUS_CLASSES[cellStatus]
                } ${isActiveCell ? "ring-2 ring-[var(--accent)]" : isActiveWord ? "outline outline-1 outline-[var(--accent)]/40" : ""}`}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
