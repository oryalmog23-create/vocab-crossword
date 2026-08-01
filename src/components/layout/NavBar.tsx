"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "בית" },
  { href: "/crossword", label: "תשבץ" },
  { href: "/practice", label: "תרגול מהיר" },
  { href: "/flashcards", label: "כרטיסיות" },
  { href: "/progress", label: "התקדמות" },
  { href: "/admin", label: "ניהול מילים" },
];

export function NavBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label='ניווט ראשי'
      className="w-full border-b border-[var(--border)] bg-[var(--surface)] sticky top-0 z-10"
    >
      <div className="max-w-3xl mx-auto flex gap-1 overflow-x-auto px-2 py-2 sm:px-4">
        {LINKS.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive ? "page" : undefined}
              className={`shrink-0 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                isActive
                  ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                  : "text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
