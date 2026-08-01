"use client";

import type { ChangeEvent } from "react";

interface JsonFileImportProps {
  onImport: (raw: unknown) => void;
  onInvalidJson: (message: string) => void;
}

export function JsonFileImport({ onImport, onInvalidJson }: JsonFileImportProps) {
  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        onImport(parsed);
      } catch {
        onInvalidJson("הקובץ שהועלה אינו JSON תקין.");
      }
    };
    reader.onerror = () => onInvalidJson("אירעה שגיאה בקריאת הקובץ.");
    reader.readAsText(file);
  };

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="file-json" className="text-sm font-medium">
        העלאת קובץ JSON
      </label>
      <input
        id="file-json"
        type="file"
        accept="application/json,.json"
        onChange={handleFile}
        className="text-sm file:me-3 file:rounded-lg file:border-0 file:bg-[var(--surface-muted)] file:px-3 file:py-2 file:text-sm"
      />
    </div>
  );
}
