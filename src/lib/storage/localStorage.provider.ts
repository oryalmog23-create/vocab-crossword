import type { GlobalStats } from "@/types/stats";
import type { Settings } from "@/types/settings";
import type { WordBank } from "@/types/word";
import { STORAGE_KEYS } from "./keys";
import type { StorageProvider } from "./storage.provider";

function safeGet<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function safeSet(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Quota exceeded or storage disabled (e.g. Safari private mode) — fail silently.
  }
}

function safeRemove(key: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export class LocalStorageProvider implements StorageProvider {
  async getWordBankOverride(): Promise<WordBank | null> {
    return safeGet<WordBank>(STORAGE_KEYS.WORD_BANK_OVERRIDE);
  }

  async setWordBankOverride(bank: WordBank | null): Promise<void> {
    if (bank === null) {
      safeRemove(STORAGE_KEYS.WORD_BANK_OVERRIDE);
      return;
    }
    safeSet(STORAGE_KEYS.WORD_BANK_OVERRIDE, bank);
  }

  async getSettings(): Promise<Settings | null> {
    return safeGet<Settings>(STORAGE_KEYS.SETTINGS);
  }

  async setSettings(settings: Settings): Promise<void> {
    safeSet(STORAGE_KEYS.SETTINGS, settings);
  }

  async getStats(): Promise<GlobalStats | null> {
    return safeGet<GlobalStats>(STORAGE_KEYS.STATS);
  }

  async setStats(stats: GlobalStats): Promise<void> {
    safeSet(STORAGE_KEYS.STATS, stats);
  }
}
