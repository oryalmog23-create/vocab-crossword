import { describe, expect, it } from "vitest";
import { normalizeHebrew, toDisplayGridWord, toGridWord } from "@/lib/words/normalize";

describe("normalizeHebrew", () => {
  it("trims and collapses whitespace", () => {
    expect(normalizeHebrew("  שלום   עולם  ")).toBe("שלומ עולמ");
  });

  it("folds final letters to base form", () => {
    expect(normalizeHebrew("שלום")).toBe("שלומ");
    expect(normalizeHebrew("מהימנות")).toBe("מהימנות");
  });

  it("strips niqqud", () => {
    const withNiqqud = `ת${"ָ"}ו${"ק"}${"ֶ"}ף`; // תוקף with vowel points
    expect(normalizeHebrew(withNiqqud)).toBe(normalizeHebrew("תוקף"));
  });

  it("strips hyphens, maqaf and quotes", () => {
    expect(normalizeHebrew("אי-התאמה")).toBe(normalizeHebrew("אי התאמה"));
    expect(normalizeHebrew('בר"ח')).toBe(normalizeHebrew("ברח"));
  });

  it("is case/whitespace insensitive for equal meanings", () => {
    expect(normalizeHebrew("תוקף ")).toBe(normalizeHebrew(" תוקף"));
  });
});

describe("toGridWord", () => {
  it("removes internal spaces for multi-word answers", () => {
    expect(toGridWord("בית ספר")).toBe(normalizeHebrew("ביתספר"));
  });
});

describe("toDisplayGridWord", () => {
  it("keeps a single word's final letter unchanged", () => {
    expect(toDisplayGridWord("שלום")).toBe("שלום");
  });

  it("folds a non-final word's trailing final-letter when merging a phrase", () => {
    // "משתנה מתערב" -> first word doesn't end in a final letter, but this checks a
    // constructed case where it would: "בין-לתחום" merges to "ביןלתחום" -> ן folds to נ.
    expect(toDisplayGridWord("בין לתחום")).toBe("בינלתחום");
  });

  it("removes spaces and keeps the true final letter at the very end", () => {
    expect(toDisplayGridWord("בית ספר")).toBe("ביתספר");
  });
});
