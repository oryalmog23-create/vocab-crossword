"use client";

import { useCallback, useEffect, useState } from "react";
import defaultWordsJson from "@/data/words.json";
import { loadWordBank } from "@/lib/words/validate";
import { storage } from "@/lib/storage";
import type { LoadWordBankResult, WordBank } from "@/types/word";

const defaultResult = loadWordBank(defaultWordsJson);

export function useWordBank() {
  const [bank, setBank] = useState<WordBank>(defaultResult.bank);
  const [isDefault, setIsDefault] = useState(true);
  const [issues, setIssues] = useState<string[]>(defaultResult.issues);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    storage.getWordBankOverride().then((override) => {
      if (cancelled) return;
      if (override && override.length > 0) {
        const result = loadWordBank(override);
        setBank(result.bank);
        setIssues(result.issues);
        setIsDefault(false);
      }
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const applyNewBank = useCallback(async (raw: unknown): Promise<LoadWordBankResult> => {
    const result = loadWordBank(raw);
    if (result.bank.length > 0) {
      await storage.setWordBankOverride(result.bank);
      setBank(result.bank);
      setIsDefault(false);
    }
    setIssues(result.issues);
    return result;
  }, []);

  const resetToDefault = useCallback(async () => {
    await storage.setWordBankOverride(null);
    setBank(defaultResult.bank);
    setIssues(defaultResult.issues);
    setIsDefault(true);
  }, []);

  return { bank, isDefault, issues, loaded, applyNewBank, resetToDefault };
}
