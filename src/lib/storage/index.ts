import { LocalStorageProvider } from "./localStorage.provider";
import type { StorageProvider } from "./storage.provider";

// Single swap point for a future Supabase/Firebase-backed provider —
// hooks and components should only ever import `storage` from here.
export const storage: StorageProvider = new LocalStorageProvider();

export type { StorageProvider } from "./storage.provider";
