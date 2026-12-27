import { describe, expect, it } from "vitest";

import {
  buildSaveCandidate,
  canSaveWord,
  detectSearchLanguage,
  getGreetingName,
  initialSearchState,
  mapSaveOutcome,
  mapSearchResponse,
  normalizeQuery,
  pickNextDeck,
  searchReducer,
  unwrapEnvelope,
  type SearchState,
  type WordResult,
} from "./vocabulary-search";

const pending = {
  word: "serendipity",
  language: "en" as const,
  definition: "Finding good things by chance.",
  translation: "sự tình cờ may mắn",
  example: "It was pure serendipity.",
  answer: "…",
  draft: { word: "serendipity", definition: "d", translation: "t", example: "e", exampleTranslation: "ví dụ" },
  save: { status: "pending" },
};

describe("mapSearchResponse", () => {
  it("maps a pending result", () => {
    const result = mapSearchResponse(pending);
    expect(result).toMatchObject({ word: "serendipity", translation: "sự tình cờ may mắn", existing: null, exampleTranslation: "ví dụ" });
    expect(canSaveWord(result!)).toBe(true);
  });

  it("flags an existing flashcard and blocks saving", () => {
    const result = mapSearchResponse({ ...pending, save: { status: "existing", flashcardId: "f1", bookId: "b1" } });
    expect(result?.existing).toEqual({ flashcardId: "f1", bookId: "b1" });
    expect(canSaveWord(result!)).toBe(false);
  });

  it("returns null for unusable payloads", () => {
    expect(mapSearchResponse(null)).toBeNull();
    expect(mapSearchResponse({ word: "x" })).toBeNull();
  });

  it("cannot save without a translation", () => {
    expect(canSaveWord(mapSearchResponse({ ...pending, translation: "", draft: {} })!)).toBe(false);
  });
});

describe("unwrapEnvelope", () => {
  it("unwraps API envelopes and passes plain bodies through", () => {
    expect(unwrapEnvelope({ success: true, data: { a: 1 } } as never)).toEqual({ a: 1 });
    expect(unwrapEnvelope({ a: 1 })).toEqual({ a: 1 });
  });
});

describe("query helpers", () => {
  it("normalizes whitespace", () => expect(normalizeQuery("  hello   world ")).toBe("hello world"));
  it("detects Vietnamese input", () => {
    expect(detectSearchLanguage("xin chào")).toBe("vi");
    expect(detectSearchLanguage("hello")).toBe("en");
  });
});

describe("buildSaveCandidate / mapSaveOutcome", () => {
  const result = mapSearchResponse(pending) as WordResult;
  it("builds a word candidate", () => {
    expect(buildSaveCandidate(result)).toEqual({
      text: "serendipity",
      type: "word",
      translation: "sự tình cờ may mắn",
      definition: "Finding good things by chance.",
      example: "It was pure serendipity.",
    });
  });
  it("omits an empty example", () => {
    expect(buildSaveCandidate({ ...result, example: "" })).not.toHaveProperty("example");
  });
  it("maps save outcomes", () => {
    expect(mapSaveOutcome({ saved: 1, duplicates: 0, failed: 0, results: [{ text: "a", status: "saved" }] })).toBe("saved");
    expect(mapSaveOutcome({ saved: 0, duplicates: 1, failed: 0, results: [{ text: "a", status: "duplicate" }] })).toBe("duplicate");
    expect(mapSaveOutcome({ saved: 0, duplicates: 0, failed: 1, results: [{ text: "a", status: "failed" }] })).toBe("failed");
    expect(mapSaveOutcome(null)).toBe("failed");
  });
});

describe("getGreetingName", () => {
  it("never returns an email", () => {
    expect(getGreetingName("a@b.com", "a@b.com")).toBe("");
    expect(getGreetingName("someone@example.com")).toBe("");
    expect(getGreetingName("  Lan ", "lan@x.com")).toBe("Lan");
  });
});

describe("pickNextDeck", () => {
  it("picks the deck with most due cards", () => {
    expect(
      pickNextDeck([
        { bookId: "a", title: "A", dueForReview: 2 },
        { bookId: "b", title: "B", dueForReview: 9 },
        { bookId: "c", title: "C", dueForReview: 0 },
      ])
    ).toEqual({ id: "b", title: "B", dueForReview: 9 });
  });
  it("returns null when nothing is due", () => {
    expect(pickNextDeck([{ id: "a", title: "A", dueForReview: 0 }])).toBeNull();
  });
});

describe("searchReducer", () => {
  const result = mapSearchResponse(pending) as WordResult;
  const loading = searchReducer(initialSearchState, { type: "search", query: "serendipity" });

  it("moves idle → loading → result", () => {
    expect(loading.phase).toBe("loading");
    const done = searchReducer(loading, { type: "success", requestId: loading.requestId, result });
    expect(done).toMatchObject({ phase: "result", save: "idle" });
  });

  it("shows empty when nothing is mapped", () => {
    expect(searchReducer(loading, { type: "success", requestId: loading.requestId, result: null }).phase).toBe("empty");
  });

  it("ignores stale responses", () => {
    const second = searchReducer(loading, { type: "search", query: "other" });
    expect(searchReducer(second, { type: "success", requestId: loading.requestId, result })).toBe(second);
    expect(searchReducer(second, { type: "failure", requestId: loading.requestId, message: "x" })).toBe(second);
  });

  it("records failures", () => {
    expect(searchReducer(loading, { type: "failure", requestId: loading.requestId, message: "down" })).toMatchObject({ phase: "error", message: "down" });
  });

  it("tracks save progress and prevents double saves", () => {
    let state: SearchState = searchReducer(loading, { type: "success", requestId: loading.requestId, result });
    state = searchReducer(state, { type: "save-start" });
    expect(state).toMatchObject({ save: "saving" });
    expect(searchReducer(state, { type: "save-start" })).toBe(state);
    expect(searchReducer(state, { type: "save-done", outcome: "saved" })).toMatchObject({ save: "saved" });
    expect(searchReducer(state, { type: "save-done", outcome: "failed", message: "no" })).toMatchObject({ save: "error", saveMessage: "no" });
  });

  it("reset invalidates in-flight requests", () => {
    const reset = searchReducer(loading, { type: "reset" });
    expect(reset.phase).toBe("idle");
    expect(searchReducer(reset, { type: "success", requestId: loading.requestId, result })).toBe(reset);
  });
});
