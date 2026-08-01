"use client";

import { useState } from "react";
import { ExportButton } from "@/components/admin/ExportButton";
import { JsonFileImport } from "@/components/admin/JsonFileImport";
import { JsonPasteImport } from "@/components/admin/JsonPasteImport";
import { ValidationErrorsList } from "@/components/admin/ValidationErrorsList";
import { Button } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";
import { useWordBank } from "@/hooks/useWordBank";

export default function AdminPage() {
  const { bank, isDefault, issues, applyNewBank, resetToDefault } = useWordBank();
  const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const handleImport = async (raw: unknown) => {
    const result = await applyNewBank(raw);
    if (result.bank.length === 0) {
      setMessage({ kind: "error", text: "לא נמצאו מילים תקינות ברשימה שסופקה. הקובץ לא נטען." });
      return;
    }
    setMessage({ kind: "success", text: `נטענו ${result.bank.length} מילים בהצלחה.` });
  };

  const handleInvalidJson = (text: string) => setMessage({ kind: "error", text });

  return (
    <div className="flex flex-col gap-4 pb-8">
      <header>
        <h1 className="text-xl font-bold">ניהול מאגר המילים</h1>
        <p className="text-sm text-[var(--foreground)]/70 mt-1">
          כרגע נטענו {bank.length} מילים ({isDefault ? "רשימת ברירת המחדל" : "רשימה מותאמת אישית"}).
        </p>
      </header>

      {message && <Toast kind={message.kind}>{message.text}</Toast>}

      <ValidationErrorsList issues={issues} />

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 flex flex-col gap-4">
        <JsonPasteImport onImport={handleImport} onInvalidJson={handleInvalidJson} />
        <hr className="border-[var(--border)]" />
        <JsonFileImport onImport={handleImport} onInvalidJson={handleInvalidJson} />
      </section>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 flex flex-wrap gap-3 items-center">
        <ExportButton bank={bank} />

        {confirmingReset ? (
          <span className="flex items-center gap-2">
            <span className="text-sm">לאפס לרשימת ברירת המחדל?</span>
            <Button
              variant="danger"
              onClick={() => {
                resetToDefault();
                setConfirmingReset(false);
                setMessage({ kind: "success", text: "המאגר אופס לרשימת ברירת המחדל." });
              }}
            >
              כן, אפס
            </Button>
            <Button variant="ghost" onClick={() => setConfirmingReset(false)}>
              ביטול
            </Button>
          </span>
        ) : (
          <Button variant="ghost" onClick={() => setConfirmingReset(true)}>
            איפוס לרשימת ברירת מחדל
          </Button>
        )}
      </section>

      <p className="text-xs text-[var(--foreground)]/60">
        פורמט: מערך JSON של אובייקטים עם <span className="ltr">english</span> (מחרוזת),{" "}
        <span className="ltr">hebrew</span> (מערך מחרוזות), <span className="ltr">category</span> (מחרוזת),
        ו-<span className="ltr">notes</span> (מחרוזת, אופציונלי).
      </p>
    </div>
  );
}
