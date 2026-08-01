import type { GlobalStats } from "@/types/stats";
import type { Settings } from "@/types/settings";
import type { WordBank } from "@/types/word";

/**
 * Abstraction over where app data lives. The only implementation today is
 * localStorage-backed, but the async signature means a future Supabase/Firebase
 * provider can slot in behind this interface without touching hooks or components.
 */
export interface StorageProvider {
  getWordBankOverride(): Promise<WordBank | null>;
  setWordBankOverride(bank: WordBank | null): Promise<void>;
  getSettings(): Promise<Settings | null>;
  setSettings(settings: Settings): Promise<void>;
  getStats(): Promise<GlobalStats | null>;
  setStats(stats: GlobalStats): Promise<void>;
}
