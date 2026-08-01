/** Maps final-form Hebrew letters to their base form, used for comparison and intersection matching. */
const FINAL_LETTER_MAP: Record<string, string> = {
  ם: "מ",
  ן: "נ",
  ך: "כ",
  ף: "פ",
  ץ: "צ",
};

/** Folds a single Hebrew character to its base (non-final) form; anything else passes through unchanged. */
export function foldFinalLetter(ch: string): string {
  return FINAL_LETTER_MAP[ch] ?? ch;
}

/**
 * Normalizes a Hebrew answer for comparison purposes:
 * strips niqqud/cantillation marks, quotes, hyphens/maqaf, collapses whitespace,
 * and folds final letter forms to their base form so ך/כ etc. compare equal.
 */
export function normalizeHebrew(input: string): string {
  return input
    .normalize("NFC")
    .replace(/[֑-ׇ]/g, "") // niqqud + cantillation marks
    .replace(/[\-־]/g, " ") // hyphens and maqaf act as word separators
    .replace(/[""'׳"'`.,]/g, "") // quotes and basic punctuation carry no meaning
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
    .split("")
    .map((ch) => FINAL_LETTER_MAP[ch] ?? ch)
    .join("");
}

/** Strips whitespace only, used to turn a multi-word Hebrew answer into one contiguous grid word. */
export function toGridWord(input: string): string {
  return normalizeHebrew(input).replace(/\s+/g, "");
}

function cleanKeepFinals(input: string): string {
  return input
    .normalize("NFC")
    .replace(/[֑-ׇ]/g, "")
    .replace(/[\-־]/g, " ")
    .replace(/[""'׳"'`.,]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Turns a Hebrew answer into the exact string shown in the crossword grid:
 * niqqud/punctuation stripped, spaces removed, one contiguous word.
 * Only the true final letter of the whole phrase keeps its final glyph (ך/ם/ן/ף/ץ);
 * a word-final letter that lands mid-phrase after merging is folded to its base
 * form, since it is no longer at a real word boundary once spaces are removed.
 */
export function toDisplayGridWord(input: string): string {
  const cleaned = cleanKeepFinals(input);
  if (cleaned.length === 0) return "";

  const parts = cleaned.split(" ");
  const folded = parts.map((part, index) => {
    if (index === parts.length - 1 || part.length === 0) return part;
    const chars = part.split("");
    const lastIndex = chars.length - 1;
    chars[lastIndex] = FINAL_LETTER_MAP[chars[lastIndex]] ?? chars[lastIndex];
    return chars.join("");
  });

  return folded.join("");
}
