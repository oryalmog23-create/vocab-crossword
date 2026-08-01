interface ValidationErrorsListProps {
  issues: string[];
}

export function ValidationErrorsList({ issues }: ValidationErrorsListProps) {
  if (issues.length === 0) return null;

  return (
    <div className="rounded-lg border border-[var(--pending-border)] bg-[var(--pending-bg)] p-3 text-sm">
      <p className="font-medium mb-1">שימו לב, חלק מהרשומות דולגו:</p>
      <ul className="list-disc pr-5 flex flex-col gap-0.5">
        {issues.map((issue, i) => (
          <li key={i}>{issue}</li>
        ))}
      </ul>
    </div>
  );
}
