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
const ARROW_CELL_TRACK = "minmax(52px, 62px)";

const CHARS_PER_CELL = 7;
const MAX_SPAN = 3;

function neededSpan(text: string): number {
  return Math.min(MAX_SPAN, Math.max(1, Math.ceil(text.length / CHARS_PER_CELL)));
}

function truncateClue(text: string, span: number, isAcross: boolean): string {
  // Across boxes grow wider (more room per line); down boxes stay one column wide but
  // grow taller, which fits more *wrapped* lines instead of more width per line.
  const max = isAcross ? span * (CHARS_PER_CELL + 3) : span * (CHARS_PER_CELL + 6);
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

interface ClueBox {
  word: PlacedWord;
  /** Top-left corner of the box, in original grid coordinates. */
  row: number;
  col: number;
  span: number;
}

interface ClueCellButtonProps {
  box: ClueBox;
  isActive: boolean;
  onSelect: (wordId: string) => void;
}

/** A clue rendered as its own dedicated (possibly multi-cell) box, reusing naturally
 * blocked cells next to the word's start — visually distinct from answer cells (its own
 * background tint) and sized to fit the full clue without overflowing. */
function ClueCellButton({ box, isActive, onSelect }: ClueCellButtonProps) {
  const { word, span } = box;
  const isAcross = word.direction === "across";

  return (
    <button
      type="button"
      lang="en"
      dir="ltr"
      onClick={() => onSelect(word.id)}
      aria-label={`עבור להגדרה: ${word.entry.english}`}
      style={{ gridRow: isAcross ? box.row + 1 : `${box.row + 1} / span ${span}`, gridColumn: isAcross ? `${box.col + 1} / span ${span}` : box.col + 1 }}
      className={`w-full min-w-0 min-h-0 overflow-hidden flex flex-col items-center justify-center gap-0.5 rounded-[3px] border px-1 py-0.5 text-center leading-tight transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] ${
        isActive
          ? "bg-[var(--accent)] text-[var(--accent-foreground)] border-[var(--accent)]"
          : "bg-[var(--clue-bg)] text-[var(--clue-fg)] border-[var(--clue-border)] hover:brightness-95"
      }`}
    >
      <span aria-hidden="true" className="text-[10px] leading-none shrink-0">
        {isAcross ? "←" : "↓"}
      </span>
      <span className="w-full min-w-0 text-[10px] font-medium leading-snug [overflow-wrap:anywhere]">
        {truncateClue(word.entry.english, span, isAcross)}
      </span>
    </button>
  );
}

/** Fallback for a word whose natural neighboring cells weren't free: floats just outside its starting cell instead. */
function ClueOverlayTag({ word, isActive, onSelect }: { word: PlacedWord; isActive: boolean; onSelect: (wordId: string) => void }) {
  const isAcross = word.direction === "across";

  return (
    <button
      type="button"
      lang="en"
      dir="ltr"
      onClick={() => onSelect(word.id)}
      aria-label={`עבור להגדרה: ${word.entry.english}`}
      className={`absolute z-10 flex items-center gap-0.5 whitespace-nowrap rounded px-1.5 py-1 text-[11px] font-medium leading-none border shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] ${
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
      <span aria-hidden="true">{isAcross ? "←" : "↓"}</span>
      <span>{truncateClue(word.entry.english, 1, isAcross)}</span>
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

  // Arrow style ("תשחץ"): each word's clue is placed in the naturally blocked cell(s)
  // right before its start — free grid space that already existed, so reusing it costs
  // nothing. The box grows (spans extra blocked cells in that same direction) to fit
  // longer clues without ever overflowing its own box. Only if no free neighbor exists
  // at all (edge of the grid, or occupied by another word) does the clue fall back to a
  // small tag floating just outside the starting cell.
  const { clueCellOrigins, hiddenClueCells, overlayWords } = useMemo(() => {
    const clueCellOrigins = new Map<string, ClueBox>();
    const hiddenClueCells = new Set<string>();
    const overlayWords = new Map<string, PlacedWord[]>();
    if (!isArrowStyle) return { clueCellOrigins, hiddenClueCells, overlayWords };

    const claimed = new Set<string>();
    const orderedWords = [...grid.words].sort((a, b) => a.row - b.row || a.col - b.col);

    for (const word of orderedWords) {
      const isAcross = word.direction === "across";
      const originRow = isAcross ? word.row : word.row - 1;
      const originCol = isAcross ? word.col - 1 : word.col;
      const originKey = `${originRow},${originCol}`;
      const originInBounds = originRow >= 0 && originRow < grid.height && originCol >= 0 && originCol < grid.width;
      const originFree = originInBounds && grid.cells[originRow][originCol].letter === null && !claimed.has(originKey);

      if (!originFree) {
        const startKey = `${word.row},${word.col}`;
        const list = overlayWords.get(startKey) ?? [];
        list.push(word);
        overlayWords.set(startKey, list);
        continue;
      }

      claimed.add(originKey);
      let span = 1;
      const desiredSpan = neededSpan(word.entry.english);

      // Grow further in the same "before" direction while there's free, unclaimed space.
      while (span < desiredSpan) {
        const extRow = isAcross ? originRow : originRow - span;
        const extCol = isAcross ? originCol - span : originCol;
        const extInBounds = extRow >= 0 && extRow < grid.height && extCol >= 0 && extCol < grid.width;
        const extKey = `${extRow},${extCol}`;
        const extFree = extInBounds && grid.cells[extRow][extCol].letter === null && !claimed.has(extKey);
        if (!extFree) break;
        claimed.add(extKey);
        hiddenClueCells.add(extKey);
        span++;
      }

      // The box's top-left corner is the furthest cell reached (smallest row/col).
      const boxRow = isAcross ? originRow : originRow - (span - 1);
      const boxCol = isAcross ? originCol - (span - 1) : originCol;
      clueCellOrigins.set(originKey, { word, row: boxRow, col: boxCol, span });
    }

    return { clueCellOrigins, hiddenClueCells, overlayWords };
  }, [grid, isArrowStyle]);

  const cellTrack = isArrowStyle ? ARROW_CELL_TRACK : NUMBERED_CELL_TRACK;

  return (
    <div
      className={`overflow-auto max-w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-2 ${
        isArrowStyle ? "pt-8 pr-8" : ""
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
              const clueBox = clueCellOrigins.get(key);
              if (clueBox) {
                return <ClueCellButton key={key} box={clueBox} isActive={clueBox.word.id === activeWordId} onSelect={onSelectWord} />;
              }
              if (hiddenClueCells.has(key)) {
                return null;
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
                  className={`w-full h-full text-center text-base sm:text-lg font-semibold rounded-[3px] border focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] ${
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
