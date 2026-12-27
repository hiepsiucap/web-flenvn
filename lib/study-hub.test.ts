import { describe, expect, it } from "vitest";

import {
  ALL_BOOKS, buildBookChips, bookScopeIds, chestProgress, dueCountFor, heroCopy, resolveSelection, reviewHref,
} from "@/lib/study-hub";

const books = [
  { id: "a", title: "Travel", totalCards: 10, parentBookId: null },
  { id: "a1", title: "Airports", totalCards: 4, parentBookId: "a" },
  { id: "b", title: "Work", totalCards: 5, parentBookId: null },
  { id: "c", title: "Empty", totalCards: 0, parentBookId: null },
];
const due = [
  { bookId: "a", dueForReview: 2 },
  { bookId: "a1", dueForReview: 3 },
  { bookId: "b", dueForReview: 7 },
];

describe("study hub logic", () => {
  it("collects nested books", () => {
    expect([...bookScopeIds("a", books)].sort()).toEqual(["a", "a1"]);
  });
  it("counts due cards for all books and for a scoped book", () => {
    expect(dueCountFor(ALL_BOOKS, due, books)).toBe(12);
    expect(dueCountFor("a", due, books)).toBe(5);
    expect(dueCountFor("missing", due, books)).toBe(0);
  });
  it("builds chips for top-level books with cards, most due first", () => {
    expect(buildBookChips(due, books)).toEqual([
      { id: "b", title: "Work", due: 7 },
      { id: "a", title: "Travel", due: 5 },
    ]);
  });
  it("falls back to all books for an unknown selection", () => {
    const chips = buildBookChips(due, books);
    expect(resolveSelection("a", chips)).toBe("a");
    expect(resolveSelection("gone", chips)).toBe(ALL_BOOKS);
  });
  it("builds the review link", () => {
    expect(reviewHref(ALL_BOOKS)).toBe("/review");
    expect(reviewHref("a b")).toBe("/review?bookId=a%20b");
  });
  it("adapts hero copy to the real state", () => {
    expect(heroCopy(12, true).title).toBe("12 words are waiting");
    expect(heroCopy(12, true).line).toBe("Review today's words to keep your streak going.");
    expect(heroCopy(1, true).title).toBe("1 word is waiting");
    expect(heroCopy(1, true).canStart).toBe(true);
    expect(heroCopy(0, true, "Work")).toMatchObject({ title: "Nothing due in Work", canStart: false });
    expect(heroCopy(0, false)).toMatchObject({ title: "No words yet", canStart: false });
  });
  it("computes chest progress", () => {
    expect(chestProgress(null)).toEqual({ score: 0, target: 100, percent: 0, done: false });
    expect(chestProgress({ todayScore: 40, dailyTarget: 100 }).percent).toBe(40);
    expect(chestProgress({ todayScore: 150, dailyTarget: 100 })).toMatchObject({ percent: 100, done: true });
  });
});
