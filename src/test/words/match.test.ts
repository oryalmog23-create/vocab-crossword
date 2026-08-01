import { describe, expect, it } from "vitest";
import { alternateAnswers, isCorrectAnswer } from "@/lib/words/match";

describe("isCorrectAnswer", () => {
  it("accepts any of several valid Hebrew answers", () => {
    const entry = { hebrew: ["הטיה", "משוא פנים"] };
    expect(isCorrectAnswer("הטיה", entry)).toBe(true);
    expect(isCorrectAnswer("משוא פנים", entry)).toBe(true);
  });

  it("rejects a wrong answer", () => {
    const entry = { hebrew: ["תוקף"] };
    expect(isCorrectAnswer("מהימנות", entry)).toBe(false);
  });

  it("ignores surrounding whitespace and niqqud", () => {
    const entry = { hebrew: ["תוקף"] };
    expect(isCorrectAnswer("  תוקף  ", entry)).toBe(true);
    const withNiqqud = `ת${"ָ"}ו${"ק"}${"ֶ"}ף`; // תוקף with vowel points
    expect(isCorrectAnswer(withNiqqud, entry)).toBe(true);
  });

  it("treats final and base letter forms as equivalent", () => {
    const entry = { hebrew: ["מהימנות"] };
    expect(isCorrectAnswer("מהימנות", entry)).toBe(true);
  });

  it("rejects an empty answer", () => {
    const entry = { hebrew: ["תוקף"] };
    expect(isCorrectAnswer("", entry)).toBe(false);
    expect(isCorrectAnswer("   ", entry)).toBe(false);
  });
});

describe("alternateAnswers", () => {
  it("excludes the answer that was used in the grid", () => {
    const entry = { hebrew: ["הטיה", "משוא פנים"] };
    expect(alternateAnswers(entry, "הטיה")).toEqual(["משוא פנים"]);
  });

  it("returns an empty array when there is only one valid answer", () => {
    const entry = { hebrew: ["תוקף"] };
    expect(alternateAnswers(entry, "תוקף")).toEqual([]);
  });
});
