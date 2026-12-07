import { http } from "./http";

export type WordMeaning = {
  definition?: { text?: string; partOfSpeech?: string };
  translation?: string;
  example?: { text?: string; translation?: string };
};
export type WordLookup = {
  word: string;
  pronunciation?: string;
  translation?: string;
  suggestions?: WordMeaning[];
  audio?: { url?: string };
  images?: { url?: string }[];
};

export async function lookupWord(
  word: string,
  signal?: AbortSignal,
): Promise<WordLookup> {
  const text = word.trim();
  if (!text || text.length > 100)
    throw new Error("Enter a word or phrase up to 100 characters.");
  const response = await http.get<{ data: WordLookup }>("/api/words/suggest", {
    query: { word: text, targetLanguage: "vi", imageLimit: 1 },
    signal,
  });
  return response.data;
}

export function buildLookupFlashcard(
  result: WordLookup,
  meaning: WordMeaning,
  bookId: string,
) {
  return {
    word: result.word,
    bookId,
    pronunciation: result.pronunciation,
    definition: meaning.definition?.text,
    partOfSpeech: meaning.definition?.partOfSpeech,
    translation: meaning.translation || result.translation,
    example: meaning.example?.text,
    exampleTranslation: meaning.example?.translation,
    audioUrl: result.audio?.url,
    imageUrl: result.images?.[0]?.url,
    autoLabel: true,
  };
}
