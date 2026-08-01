"use client";

import { useCallback, useState } from "react";
import { selectWords } from "@/lib/srs/selectWords";
import type { WordStat } from "@/types/stats";
import type { WordBank, WordEntry } from "@/types/word";

const DEFAULT_QUEUE_SIZE = 15;

export interface UsePracticeQueueOptions {
  wordBank: WordBank;
  perWordStats: Record<string, WordStat>;
  queueSize?: number;
}

/** Drives both Quick Practice and Flashcards: a spaced-repetition-ordered queue with manual refill. */
export function usePracticeQueue({ wordBank, perWordStats, queueSize = DEFAULT_QUEUE_SIZE }: UsePracticeQueueOptions) {
  const [queue, setQueue] = useState<WordEntry[]>([]);
  const [index, setIndex] = useState(0);
  const [category, setCategory] = useState<string>("all");

  const refill = useCallback(
    (nextCategory: string = category) => {
      setCategory(nextCategory);
      const words = selectWords(wordBank, perWordStats, queueSize, { category: nextCategory });
      setQueue(words);
      setIndex(0);
    },
    [wordBank, perWordStats, queueSize, category]
  );

  const advance = useCallback(() => {
    setIndex((i) => Math.min(i + 1, queue.length));
  }, [queue.length]);

  const current = index < queue.length ? queue[index] : null;
  const isExhausted = queue.length > 0 && index >= queue.length;

  return { queue, current, index, total: queue.length, isExhausted, refill, advance };
}
