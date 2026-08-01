"use client";

import { useEffect, useMemo, useRef } from "react";
import type { CrosswordGrid as CrosswordGridData, PlacedWord } from "@/lib/crossword/types";
import type { CellStatus } from "@/hooks/useCrossword";
import type { PuzzleStyle } from "@/types/settings";

interface CrosswordGridProps {
  grid: CrosswordGridData;
  values: string[][];
  status: CellStatus[][];
  activeWordId: string | null;
  activeCell: { row: number; col: number } | null;
  puzzleStyle: PuzzleStyle;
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

// Arrow-style ("תשחץ") cells are bigger than the numbered style: clue text needs real
// room, which a compact 30-40px crossword cell has no space for.
const NUMBERED_CELL_TRACK = "minmax(30px, 40px)";
const ARROW_CELL_TRACK = "minmax(58px, 70px)";

interface ClueCellButtonProps {
  cellWords: PlacedWord[];
  activeWordId: string | null;
  onSelect: (wordId: string) => void;
}

/** A single grid cell reused as a clue box: authentic arrowword style — plain gray box,
 * a small inline arrow next to the clue text, and (when the same free cell sits next to
 * two different word starts) two clues stacked with a thin divider instead of spanning
 * extra cells. */
function ClueCellButton({ cellWords, activeWordId, onSelect }: ClueCellButtonProps) {
  return (
    <div className="flex h-full w-full flex-col divide-y divide-[var(--clue-border)] overflow-hidden border border-[var(--clue-border)] bg-[var(--clue-bg)]">
      {cellWords.map((word) => {
        const isAcross = word.direction === "across";
        const isActive = word.id === activeWordId;
        return (
          <button
            key={word.id}
            type="button"
            lang="en"
            dir="ltr"
            onClick={() => onSelect(word.id)}
            aria-label={`עבור להגדרה: ${word.entry.english}`}
            className={`flex min-h-0 min-w-0 flex-1 items-center justify-center gap-0.5 overflow-hidden px-0.5 text-center leading-none transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] ${
              isActive ? "bg-[var(--accent)] text-[var(--accent-foreground)]" : "text-[var(--clue-fg)] hover:brightness-95"
            }`}
          >
            <span aria-hidden="true" className="shrink-0 text-[8px] leading-none">
              {isAcross ? "←" : "↓"}
            </span>
            <span className="line-clamp-2 min-w-0 text-[8.5px] font-medium leading-[1.05] break-words">{word.entry.english}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Fallback for a word whose natural neighboring cell wasn't free (or already holds two
 * clues): floats just outside its starting cell instead. */
function ClueOverlayTag({ word, isActive, onSelect }: { word: PlacedWord; isActive: boolean; onSelect: (wordId: string) => void }) {
  const isAcross = word.direction === "across";

  return (
    <button
      type="button"
      lang="en"
      dir="ltr"
      onClick={() => onSelect(word.id)}
      aria-label={`עבור להגדרה: ${word.entry.english}`}
      className={`absolute z-10 flex max-w-[88px] items-center gap-0.5 rounded px-1.5 py-1 text-[11px] font-medium leading-none border shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] ${
        isActive
          ? "bg-[var(--accent)] text-[var(--accent-foreground)] border-[var(--accent)]"
          : "bg-[var(--clue-bg)] text-[var(--clue-fg)] border-[var(--clue-border)] hover:brightness-95"
      }`}
      style={
        isAcross
          ? { top: "50%", left: "100%", transform: "translateY(-50%)" }
          : { left: "50%", bottom: "100%", transform: "translateX(-50%)" }
      }
    >
      <span aria-hidden="true" className="shrink-0">
        {isAcross ? "←" : "↓"}
      </span>
      <span className="min-w-0 truncate">{word.entry.english}</span>
    </button>
  );
}

export function CrosswordGrid({
  grid,
  values,
  status,
  activeWordId,
  activeCell,
  puzzleStyle,
  onSelectCell,
  onSelectWord,
  onType,
  onBackspace,
}: CrosswordGridProps) {
  const inputRefs = useRef(new Map<string, HTMLInputElement>());
  const isArrowStyle = puzzleStyle === "arrow";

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

  // Arrow style ("תשחץ"): each word's clue is placed in the naturally blocked cell right
  // before its start — free grid space that already existed, so reusing it costs nothing.
  // A single cell can hold up to two clues stacked with a divider, matching real
  // arrowword puzzles, when two different word starts share the same free neighbor. Only
  // once a cell already holds two clues (or no free neighbor exists at all — edge of the
  // grid, or occupied by another word) does a clue fall back to a small tag floating just
  // outside its starting cell.
  const { clueCells, overlayWords } = useMemo(() => {
    const clueCells = new Map<string, PlacedWord[]>();
    const overlayWords = new Map<string, PlacedWord[]>();
    if (!isArrowStyle) return { clueCells, overlayWords };

    const orderedWords = [...grid.words].sort((a, b) => a.row - b.row || a.col - b.col);

    for (const word of orderedWords) {
      const isAcross = word.direction === "across";
      const originRow = isAcross ? word.row : word.row - 1;
      const originCol = isAcross ? word.col - 1 : word.col;
      const originKey = `${originRow},${originCol}`;
      const originInBounds = originRow >= 0 && originRow < grid.height && originCol >= 0 && originCol < grid.width;
      const originFree = originInBounds && grid.cells[originRow][originCol].letter === null;
      const existing = clueCells.get(originKey);

      if (originFree && (!existing || existing.length < 2)) {
        clueCells.set(originKey, [...(existing ?? []), word]);
        continue;
      }

      const startKey = `${word.row},${word.col}`;
      const list = overlayWords.get(startKey) ?? [];
      list.push(word);
      overlayWords.set(startKey, list);
    }

    return { clueCells, overlayWords };
  }, [grid, isArrowStyle]);

  const cellTrack = isArrowStyle ? ARROW_CELL_TRACK : NUMBERED_CELL_TRACK;

  return (
    <div
      className={`overflow-auto max-w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-2 ${
        isArrowStyle ? "pt-8 pr-[96px]" : ""
      }`}
    >
      <div
        role="grid"
        aria-label="לוח התשבץ"
        className="grid gap-[2px]"
        style={{
          gridTemplateColumns: `repeat(${grid.width}, ${cellTrack})`,
          gridTemplateRows: `repeat(${grid.height}, ${cellTrack})`,
        }}
        dir="rtl"
      >
        {grid.cells.map((rowCells, row) =>
          rowCells.map((cell, col) => {
            const key = `${row},${col}`;
            const gridPosition = { gridRow: row + 1, gridColumn: col + 1 };

            if (cell.letter === null) {
              const cellWords = clueCells.get(key);
              if (cellWords) {
                return (
                  <div key={key} className="aspect-square" style={gridPosition}>
                    <ClueCellButton cellWords={cellWords} activeWordId={activeWordId} onSelect={onSelectWord} />
                  </div>
                );
              }
              return <div key={key} aria-hidden className="aspect-square" style={gridPosition} />;
            }

            const isActiveCell = activeCell?.row === row && activeCell?.col === col;
            const isActiveWord = activeWordCellKeys.has(key);
            const cellStatus = status[row][col];
            const overlaysHere = overlayWords.get(key);

            return (
              <div key={key} className="relative aspect-square" role="gridcell" style={gridPosition}>
                {!isArrowStyle && cell.number !== undefined && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 right-0.5 text-[9px] leading-none text-[var(--foreground)]/70 select-none pointer-events-none"
                  >
                    {cell.number}
                  </span>
                )}
                {overlaysHere?.map((word) => (
                  <ClueOverlayTag key={word.id} word={word} isActive={word.id === activeWordId} onSelect={onSelectWord} />
                ))}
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
