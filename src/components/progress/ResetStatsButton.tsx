"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

interface ResetStatsButtonProps {
  onConfirm: () => void;
}

export function ResetStatsButton({ onConfirm }: ResetStatsButtonProps) {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-sm">לאפס את כל הסטטיסטיקות?</span>
        <Button
          variant="danger"
          onClick={() => {
            onConfirm();
            setConfirming(false);
          }}
        >
          כן, אפס
        </Button>
        <Button variant="ghost" onClick={() => setConfirming(false)}>
          ביטול
        </Button>
      </div>
    );
  }

  return (
    <Button variant="ghost" onClick={() => setConfirming(true)}>
      איפוס סטטיסטיקות
    </Button>
  );
}
