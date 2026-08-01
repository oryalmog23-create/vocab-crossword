"use client";

import { useCallback, useEffect, useState } from "react";
import { storage } from "@/lib/storage";
import { createEmptyGlobalStats } from "@/lib/stats/schema";
import { recordHintUsed, recordPuzzleCompleted, recordWordAttempt, resetStats } from "@/lib/stats/update";
import type { GlobalStats } from "@/types/stats";

export function useStats() {
  const [stats, setStats] = useState<GlobalStats>(createEmptyGlobalStats());
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    storage.getStats().then((saved) => {
      if (cancelled) return;
      if (saved) setStats(saved);
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const recordAttempt = useCallback((english: string, correct: boolean) => {
    setStats((prev) => {
      const next = recordWordAttempt(prev, english, correct);
      storage.setStats(next);
      return next;
    });
  }, []);

  const recordHint = useCallback(() => {
    setStats((prev) => {
      const next = recordHintUsed(prev);
      storage.setStats(next);
      return next;
    });
  }, []);

  const recordPuzzle = useCallback((durationMs: number) => {
    setStats((prev) => {
      const next = recordPuzzleCompleted(prev, durationMs);
      storage.setStats(next);
      return next;
    });
  }, []);

  const resetAll = useCallback(() => {
    const empty = resetStats();
    setStats(empty);
    storage.setStats(empty);
  }, []);

  return { stats, loaded, recordAttempt, recordHint, recordPuzzle, resetAll };
}
