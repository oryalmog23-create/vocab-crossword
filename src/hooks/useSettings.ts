"use client";

import { useCallback, useEffect, useState } from "react";
import { storage } from "@/lib/storage";
import { DEFAULT_SETTINGS, type Settings } from "@/types/settings";

export function useSettings() {
  const [settings, setSettingsState] = useState<Settings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    storage.getSettings().then((saved) => {
      if (cancelled) return;
      if (saved) setSettingsState({ ...DEFAULT_SETTINGS, ...saved });
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettingsState((prev) => {
      const next = { ...prev, ...patch };
      storage.setSettings(next);
      return next;
    });
  }, []);

  return { settings, updateSettings, loaded };
}
