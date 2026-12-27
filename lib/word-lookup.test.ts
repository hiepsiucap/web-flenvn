import { afterEach, describe, expect, it, vi } from "vitest";
import { http } from "./http";
import { buildLookupFlashcard, lookupWord } from "./word-lookup";

vi.mock("./http", () => ({ http: { get: vi.fn(), post: vi.fn() } }));
afterEach(() => vi.clearAllMocks());

describe("Word lookup", () => {
  it("uses the word endpoint without creating a chat", async () => {
    vi.mocked(http.get).mockResolvedValue({
      data: { word: "bank", suggestions: [] },
    });
    expect(await lookupWord(" bank ")).toEqual({
      word: "bank",
      suggestions: [],
    });
    expect(http.get).toHaveBeenCalledWith(
      "/api/words/suggest",
      expect.objectContaining({
        query: { word: "bank", targetLanguage: "vi", imageLimit: 1 },
      }),
    );
    expect(http.post).not.toHaveBeenCalled();
  });

  it("saves the selected meaning rather than a different definition", () => {
    expect(
      buildLookupFlashcard(
        { word: "bank", pronunciation: "/bæŋk/" },
        {
          definition: {
            text: "The land beside a river.",
            partOfSpeech: "noun",
          },
          translation: "bờ sông",
          example: {
            text: "We sat on the bank.",
            translation: "Chúng tôi ngồi trên bờ sông.",
          },
        },
        "book-1",
      ),
    ).toMatchObject({
      word: "bank",
      bookId: "book-1",
      definition: "The land beside a river.",
      translation: "bờ sông",
      example: "We sat on the bank.",
      pronunciation: "/bæŋk/",
    });
  });
});
