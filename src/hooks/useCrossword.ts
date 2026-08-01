"use client";

import { useCallback, useMemo, useState } from "react";
import { generateCrossword } from "@/lib/crossword/generate";
import { DIFFICULTY_CONFIG } from "@/lib/crossword/difficulty";
import type { CrosswordGrid, PlacedWord } from "@/lib/crossword/types";
import { alternateAnswers } from "@/lib/words/match";
import { foldFinalLetter } from "@/lib/words/normalize";
import { selectWords } from "@/lib/srs/selectWords";
import type { Difficulty } from "@/types/settings";
import type { WordBank } from "@/types/word";
import type { WordStat } from "@/types/stats";

export type CellStatus = "empty" | "pending" | "correct" | "incorrect";

export interface CrosswordSessionState {
  grid: CrosswordGrid | null;
  message?: string;
  values: string[][];
  status: CellStatus[][];
  activeWordId: string | null;
  activeCell: { row: number; col: number } | null;
  hintsUsed: number;
  isComplete: boolean;
  startedAt: number;
  completedAt: number | null;
}

function emptyGrids(grid: CrosswordGrid): { values: string[][]; status: CellStatus[][] } {
  const values = grid.cells.map((row) => row.map(() => ""));
  const status = grid.cells.map((row) => row.map((cell) => (cell.letter === null ? "empty" : ("empty" as CellStatus))));
  return { values, status };
}

function firstWord(grid: CrosswordGrid): PlacedWord | null {
  return grid.words.length > 0 ? [...grid.words].sort((a, b) => a.number - b.number)[0] : null;
}

export interface UseCrosswordOptions {
  wordBank: WordBank;
  perWordStats: Record<string, WordStat>;
  onWordAttempt?: (english: string, correct: boolean) => void;
  onPuzzleComplete?: (durationMs: number) => void;
  onHintUsed?: () => void;
}

export function useCrossword({ wordBank, perWordStats, onWordAttempt, onPuzzleComplete, onHintUsed }: UseCrosswordOptions) {
  const [session, setSession] = useState<CrosswordSessionState>({
    grid: null,
    values: [],
    status: [],
    activeWordId: null,
    activeCell: null,
    hintsUsed: 0,
    isComplete: false,
    startedAt: 0,
    completedAt: null,
  });
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");

  const difficultyConfig = DIFFICULTY_CONFIG[difficulty];

  const activeWord: PlacedWord | null = useMemo(() => {
    if (!session.grid || !session.activeWordId) return null;
    return session.grid.words.find((w) => w.id === session.activeWordId) ?? null;
  }, [session.grid, session.activeWordId]);

  const newPuzzle = useCallback(
    (wordCount: number, nextDifficulty: Difficulty, category: string) => {
      setDifficulty(nextDifficulty);
      const words = selectWords(wordBank, perWordStats, wordCount, { category });
      const result = generateCrossword(words);

      if (!result.grid) {
        setSession({
          grid: null,
          message: result.message,
          values: [],
          status: [],
          activeWordId: null,
          activeCell: null,
          hintsUsed: 0,
          isComplete: false,
          startedAt: Date.now(),
          completedAt: null,
        });
        return result;
      }

      const { values, status } = emptyGrids(result.grid);
      const first = firstWord(result.grid);
      setSession({
        grid: result.grid,
        message: result.message,
        values,
        status,
        activeWordId: first?.id ?? null,
        activeCell: first ? { row: first.row, col: first.col } : null,
        hintsUsed: 0,
        isComplete: false,
        startedAt: Date.now(),
        completedAt: null,
      });
      return result;
    },
    [wordBank, perWordStats]
  );

  const wordCells = useCallback(
    (word: PlacedWord): { row: number; col: number; index: number }[] => {
      const cells: { row: number; col: number; index: number }[] = [];
      for (let i = 0; i < word.length; i++) {
        cells.push({
          row: word.direction === "down" ? word.row + i : word.row,
          col: word.direction === "across" ? word.col + i : word.col,
          index: i,
        });
      }
      return cells;
    },
    []
  );

  const wordsAtCell = useCallback(
    (row: number, col: number): PlacedWord[] => {
      if (!session.grid) return [];
      const cell = session.grid.cells[row]?.[col];
      if (!cell) return [];
      return cell.wordIds.map((id) => session.grid!.words.find((w) => w.id === id)!).filter(Boolean);
    },
    [session.grid]
  );

  const selectCell = useCallback(
    (row: number, col: number) => {
      const words = wordsAtCell(row, col);
      if (words.length === 0) return;
      setSession((prev) => {
        const keepDirection = words.find((w) => w.id === prev.activeWordId);
        const chosen = keepDirection ?? words[0];
        return { ...prev, activeCell: { row, col }, activeWordId: chosen.id };
      });
    },
    [wordsAtCell]
  );

  const selectWord = useCallback(
    (wordId: string) => {
      if (!session.grid) return;
      const word = session.grid.words.find((w) => w.id === wordId);
      if (!word) return;
      setSession((prev) => ({ ...prev, activeWordId: wordId, activeCell: { row: word.row, col: word.col } }));
    },
    [session.grid]
  );

  const stepActiveWord = useCallback(
    (delta: number) => {
      if (!session.grid || session.grid.words.length === 0) return;
      const ordered = [...session.grid.words].sort((a, b) => a.number - b.number);
      const currentIndex = ordered.findIndex((w) => w.id === session.activeWordId);
      const nextIndex = (currentIndex + delta + ordered.length) % ordered.length;
      selectWord(ordered[nextIndex].id);
    },
    [session.grid, session.activeWordId, selectWord]
  );

  const checkCompletion = useCallback((status: CellStatus[][], grid: CrosswordGrid): boolean => {
    for (let r = 0; r < grid.height; r++) {
      for (let c = 0; c < grid.width; c++) {
        if (grid.cells[r][c].letter !== null && status[r][c] !== "correct") return false;
      }
    }
    return true;
  }, []);

  /** Checks whether the puzzle just became complete, firing the completion callback once. */
  const finalize = useCallback(
    (prev: CrosswordSessionState, status: CellStatus[][]): { isComplete: boolean; completedAt: number | null } => {
      if (prev.isComplete) return { isComplete: true, completedAt: prev.completedAt };
      if (!prev.grid || !checkCompletion(status, prev.grid)) return { isComplete: false, completedAt: null };
      const completedAt = Date.now();
      onPuzzleComplete?.(completedAt - prev.startedAt);
      return { isComplete: true, completedAt };
    },
    [checkCompletion, onPuzzleComplete]
  );

  const typeLetter = useCallback(
    (letter: string) => {
      setSession((prev) => {
        if (!prev.grid || !prev.activeCell || prev.isComplete) return prev;
        const { row, col } = prev.activeCell;
        const cell = prev.grid.cells[row][col];
        if (cell.letter === null) return prev;

        const values = prev.values.map((r) => [...r]);
        const status = prev.status.map((r) => [...r]);
        values[row][col] = letter;

        if (difficultyConfig.liveChecking) {
          status[row][col] = foldFinalLetter(letter) === cell.letter ? "correct" : "incorrect";
        } else {
          status[row][col] = "pending";
        }

        const { isComplete, completedAt } = difficultyConfig.liveChecking
          ? finalize(prev, status)
          : { isComplete: prev.isComplete, completedAt: prev.completedAt };

        // Move to the next cell in the active word, if any.
        let nextCell = prev.activeCell;
        const word = prev.grid.words.find((w) => w.id === prev.activeWordId);
        if (word) {
          const cells = wordCells(word);
          const currentIndex = cells.findIndex((c) => c.row === row && c.col === col);
          if (currentIndex >= 0 && currentIndex + 1 < cells.length) {
            nextCell = { row: cells[currentIndex + 1].row, col: cells[currentIndex + 1].col };
          }
        }

        return { ...prev, values, status, activeCell: nextCell, isComplete, completedAt };
      });
    },
    [difficultyConfig.liveChecking, finalize, wordCells]
  );

  const backspace = useCallback(() => {
    setSession((prev) => {
      if (!prev.grid || !prev.activeCell) return prev;
      const { row, col } = prev.activeCell;
      const values = prev.values.map((r) => [...r]);
      const status = prev.status.map((r) => [...r]);

      if (values[row][col] !== "") {
        values[row][col] = "";
        status[row][col] = "empty";
        return { ...prev, values, status };
      }

      const word = prev.grid.words.find((w) => w.id === prev.activeWordId);
      if (!word) return prev;
      const cells = wordCells(word);
      const currentIndex = cells.findIndex((c) => c.row === row && c.col === col);
      if (currentIndex > 0) {
        const target = cells[currentIndex - 1];
        values[target.row][target.col] = "";
        status[target.row][target.col] = "empty";
        return { ...prev, values, status, activeCell: { row: target.row, col: target.col } };
      }
      return prev;
    });
  }, [wordCells]);

  const checkWord = useCallback(() => {
    setSession((prev) => {
      if (!prev.grid || !activeWord) return prev;
      const status = prev.status.map((r) => [...r]);
      const cells = wordCells(activeWord);
      let allCorrect = true;
      let allFilled = true;
      for (const { row, col } of cells) {
        const typed = prev.values[row][col];
        if (!typed) {
          allFilled = false;
          continue;
        }
        const correct = foldFinalLetter(typed) === prev.grid.cells[row][col].letter;
        status[row][col] = correct ? "correct" : "incorrect";
        if (!correct) allCorrect = false;
      }
      if (allFilled) {
        onWordAttempt?.(activeWord.entry.english, allCorrect);
      }
      const { isComplete, completedAt } = finalize(prev, status);
      return { ...prev, status, isComplete, completedAt };
    });
  }, [activeWord, wordCells, finalize, onWordAttempt]);

  const checkPuzzle = useCallback(() => {
    setSession((prev) => {
      if (!prev.grid) return prev;
      const status = prev.status.map((r) => [...r]);
      for (const word of prev.grid.words) {
        const cells = wordCells(word);
        let allCorrect = true;
        let allFilled = true;
        for (const { row, col } of cells) {
          const typed = prev.values[row][col];
          if (!typed) {
            allFilled = false;
            continue;
          }
          const correct = foldFinalLetter(typed) === prev.grid.cells[row][col].letter;
          status[row][col] = correct ? "correct" : "incorrect";
          if (!correct) allCorrect = false;
        }
        if (allFilled) onWordAttempt?.(word.entry.english, allCorrect);
      }
      const { isComplete, completedAt } = finalize(prev, status);
      return { ...prev, status, isComplete, completedAt };
    });
  }, [wordCells, finalize, onWordAttempt]);

  const hint = useCallback(() => {
    setSession((prev) => {
      if (!prev.grid || !activeWord) return prev;
      if (difficultyConfig.maxHints !== null && prev.hintsUsed >= difficultyConfig.maxHints) return prev;

      const cells = wordCells(activeWord);
      const target = cells.find(({ row, col }) => foldFinalLetter(prev.values[row][col]) !== prev.grid!.cells[row][col].letter);
      if (!target) return prev;

      const values = prev.values.map((r) => [...r]);
      const status = prev.status.map((r) => [...r]);
      values[target.row][target.col] = prev.grid.cells[target.row][target.col].letter ?? "";
      status[target.row][target.col] = "correct";
      onHintUsed?.();

      const { isComplete, completedAt } = finalize(prev, status);
      return { ...prev, values, status, hintsUsed: prev.hintsUsed + 1, isComplete, completedAt };
    });
  }, [activeWord, difficultyConfig.maxHints, wordCells, finalize, onHintUsed]);

  const revealWord = useCallback(() => {
    setSession((prev) => {
      if (!prev.grid || !activeWord) return prev;
      const values = prev.values.map((r) => [...r]);
      const status = prev.status.map((r) => [...r]);
      for (const { row, col } of wordCells(activeWord)) {
        values[row][col] = prev.grid.cells[row][col].letter ?? "";
        status[row][col] = "correct";
      }
      const { isComplete, completedAt } = finalize(prev, status);
      return { ...prev, values, status, isComplete, completedAt };
    });
  }, [activeWord, wordCells, finalize]);

  const clearPuzzle = useCallback(() => {
    setSession((prev) => {
      if (!prev.grid) return prev;
      const { values, status } = emptyGrids(prev.grid);
      return { ...prev, values, status, isComplete: false, completedAt: null };
    });
  }, []);

  const getAlternateAnswers = useCallback((word: PlacedWord): string[] => alternateAnswers(word.entry, word.answer), []);

  return {
    session,
    difficulty,
    difficultyConfig,
    activeWord,
    newPuzzle,
    selectCell,
    selectWord,
    nextWord: () => stepActiveWord(1),
    prevWord: () => stepActiveWord(-1),
    typeLetter,
    backspace,
    checkWord,
    checkPuzzle,
    hint,
    revealWord,
    clearPuzzle,
    wordCells,
    wordsAtCell,
    getAlternateAnswers,
  };
}
