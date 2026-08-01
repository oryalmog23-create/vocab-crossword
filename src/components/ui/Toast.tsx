interface ToastProps {
  kind: "success" | "error" | "info";
  children: React.ReactNode;
}

const KIND_CLASSES: Record<ToastProps["kind"], string> = {
  success: "bg-[var(--success-bg)] text-[var(--success-fg)] border-[var(--success-border)]",
  error: "bg-[var(--error-bg)] text-[var(--error-fg)] border-[var(--error-border)]",
  info: "bg-[var(--surface-muted)] text-[var(--foreground)] border-[var(--border)]",
};

/** A calm, inline status message — not a childish popup, just a clearly-colored banner. */
export function Toast({ kind, children }: ToastProps) {
  return (
    <div role="status" className={`rounded-lg border px-4 py-3 text-sm ${KIND_CLASSES[kind]}`}>
      {children}
    </div>
  );
}
