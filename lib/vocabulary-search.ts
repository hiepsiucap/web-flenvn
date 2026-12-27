import type { ApiEnvelope } from "@/lib/auth-types";
import type { UserRank } from "@/lib/dashboard-data";

export type SearchLanguage = "en" | "vi";

/** Raw body returned by POST /words/vocabulary-search (optionally wrapped in an envelope). */
export type VocabularySearchResponse = {
  word?: string;
  language?: SearchLanguage;
  definition?: string;
  translation?: string;
  example?: string;
  answer?: string;
  draft?: {
    word?: string;
    definition?: string;
    translation?: string;
    example?: string;
    exampleTranslation?: string;
    bookId?: string;
  };
  save?: { status?: string; flashcardId?: string; bookId?: string };
};

export type WordResult = {
  word: string;
  language: SearchLanguage;
  definition: string;
  translation: string;
  example: string;
  exampleTranslation: string;
  /** Present when the word is already a flashcard. */
  existing: { flashcardId: string; bookId: string } | null;
};

export type SaveCandidate = {
  text: string;
  type: "word";
  translation: string;
  definition: string;
  example?: string;
};

export type SaveResponse = {
  saved: number;
  duplicates: number;
  failed: number;
  results: { text: string; status: "saved" | "duplicate" | "failed"; error?: string }[];
};

export type SaveOutcome = "saved" | "duplicate" | "failed";

const VIETNAMESE_CHARACTERS =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

export function unwrapEnvelope<T>(response: ApiEnvelope<T> | T): T {
  if (response && typeof response === "object" && "data" in response && "success" in response) {
    return (response as ApiEnvelope<T>).data;
  }
  return response as T;
}

export function normalizeQuery(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

export function detectSearchLanguage(query: string): SearchLanguage {
  return VIETNAMESE_CHARACTERS.test(query) ? "vi" : "en";
}

/** Maps the API payload to the view model, or null when it has nothing usable to show. */
export function mapSearchResponse(raw: VocabularySearchResponse | null | undefined): WordResult | null {
  if (!raw || typeof raw !== "object") return null;
  const draft = raw.draft ?? {};
  const word = (raw.word ?? draft.word ?? "").trim();
  const definition = (raw.definition ?? draft.definition ?? "").trim();
  if (!word || !definition) return null;

  const existing =
    raw.save?.status === "existing" && raw.save.flashcardId
      ? { flashcardId: raw.save.flashcardId, bookId: raw.save.bookId ?? "" }
      : null;

  return {
    word,
    language: raw.language === "vi" ? "vi" : "en",
    definition,
    translation: (raw.translation ?? draft.translation ?? "").trim(),
    example: (raw.example ?? draft.example ?? "").trim(),
    exampleTranslation: (draft.exampleTranslation ?? "").trim(),
    existing,
  };
}

/** A word can only be saved with a translation and a definition (backend requirement). */
export function canSaveWord(result: WordResult) {
  return !result.existing && Boolean(result.translation && result.definition);
}

export function buildSaveCandidate(result: WordResult): SaveCandidate {
  return {
    text: result.word,
    type: "word",
    translation: result.translation,
    definition: result.definition,
    ...(result.example ? { example: result.example } : {}),
  };
}

export function mapSaveOutcome(response: SaveResponse | null | undefined): SaveOutcome {
  const status = response?.results?.[0]?.status;
  if (status === "saved" || status === "duplicate") return status;
  if (!status && response?.saved) return "saved";
  if (!status && response?.duplicates) return "duplicate";
  return "failed";
}

/** Never expose a raw email as a display name. */
export function getGreetingName(name: string | null | undefined, email?: string | null) {
  const value = (name ?? "").trim();
  if (!value || value.includes("@") || (email && value.toLowerCase() === email.toLowerCase())) {
    return "";
  }
  return value;
}

export function formatRankBadge(rank: UserRank | null, level: number, exp: number) {
  const label = rank?.displayName || rank?.name;
  return [label, `Lv ${level}`, `${exp.toLocaleString("en-US")} XP`].filter(Boolean).join(" · ");
}

export type NextDeck = { id: string; title: string; dueForReview: number };

/** The deck with the most cards due, or null when nothing is due. */
export function pickNextDeck(
  books: { bookId?: string; id?: string; title: string; dueForReview: number }[]
): NextDeck | null {
  let best: NextDeck | null = null;
  for (const book of books) {
    const id = book.bookId ?? book.id;
    if (!id || book.dueForReview <= 0) continue;
    if (!best || book.dueForReview > best.dueForReview) {
      best = { id, title: book.title, dueForReview: book.dueForReview };
    }
  }
  return best;
}

export type SaveStatus = "idle" | "saving" | "saved" | "duplicate" | "error";

export type SearchState =
  | { phase: "idle"; requestId: number }
  | { phase: "loading"; requestId: number; query: string }
  | { phase: "error"; requestId: number; query: string; message: string }
  | { phase: "empty"; requestId: number; query: string }
  | { phase: "result"; requestId: number; query: string; result: WordResult; save: SaveStatus; saveMessage: string };

export type SearchAction =
  | { type: "search"; query: string }
  | { type: "success"; requestId: number; result: WordResult | null }
  | { type: "failure"; requestId: number; message: string }
  | { type: "save-start" }
  | { type: "save-done"; outcome: SaveOutcome; message?: string }
  | { type: "reset" };

export const initialSearchState: SearchState = { phase: "idle", requestId: 0 };

/** Pure state machine; stale responses (older requestId) are ignored. */
export function searchReducer(state: SearchState, action: SearchAction): SearchState {
  switch (action.type) {
    case "search":
      return { phase: "loading", requestId: state.requestId + 1, query: action.query };
    case "success":
      if (action.requestId !== state.requestId || state.phase !== "loading") return state;
      return action.result
        ? { phase: "result", requestId: state.requestId, query: state.query, result: action.result, save: "idle", saveMessage: "" }
        : { phase: "empty", requestId: state.requestId, query: state.query };
    case "failure":
      if (action.requestId !== state.requestId || state.phase !== "loading") return state;
      return { phase: "error", requestId: state.requestId, query: state.query, message: action.message };
    case "save-start":
      if (state.phase !== "result" || state.save === "saving" || state.save === "saved") return state;
      return { ...state, save: "saving", saveMessage: "" };
    case "save-done":
      if (state.phase !== "result") return state;
      return {
        ...state,
        save: action.outcome === "failed" ? "error" : action.outcome,
        saveMessage: action.message ?? "",
      };
    case "reset":
      return { phase: "idle", requestId: state.requestId + 1 };
  }
}
