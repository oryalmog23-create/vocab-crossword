"use client";

import { Button } from "@/components/ui/Button";
import { serializeWordBank } from "@/lib/words/validate";
import type { WordBank } from "@/types/word";

interface ExportButtonProps {
  bank: WordBank;
}

export function ExportButton({ bank }: ExportButtonProps) {
  const handleExport = () => {
    const blob = new Blob([serializeWordBank(bank)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "words.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Button variant="secondary" onClick={handleExport}>
      ייצוא הרשימה הנוכחית
    </Button>
  );
}
