"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

interface JsonPasteImportProps {
  onImport: (raw: unknown) => void;
  onInvalidJson: (message: string) => void;
}

export function JsonPasteImport({ onImport, onInvalidJson }: JsonPasteImportProps) {
  const [text, setText] = useState("");

  const handleLoad = () => {
    try {
      const parsed = JSON.parse(text);
      onImport(parsed);
    } catch {
      onInvalidJson("הטקסט שהודבק אינו JSON תקין. ודאו שהעתקתם מערך שלם, כולל הסוגריים המרובעים.");
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="paste-json" className="text-sm font-medium">
        הדבקת רשימת מילים (JSON)
      </label>
      <textarea
        id="paste-json"
        dir="ltr"
        rows={6}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder='[{"english": "bias", "hebrew": ["הטיה"], "category": "..."}]'
        className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-mono ltr"
      />
      <Button onClick={handleLoad} disabled={text.trim().length === 0} className="self-start">
        טען מהטקסט שהודבק
      </Button>
    </div>
  );
}
