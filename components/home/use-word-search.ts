"use client";

import { useCallback, useReducer, useRef } from "react";

import { HttpError } from "@/lib/http";
import type { ApiErrorResponse } from "@/lib/auth-types";
import { notifyClientDataChanged, saveVocabularyClient, searchVocabularyClient } from "@/lib/client-api";
import { recordBookSave } from "@/lib/book-save-preference";
import {
  buildSaveCandidate,
  canSaveWord,
  detectSearchLanguage,
  initialSearchState,
  mapSaveOutcome,
  mapSearchResponse,
  normalizeQuery,
  searchReducer,
} from "@/lib/vocabulary-search";

function errorMessage(error: unknown, fallback: string) {
  if (error instanceof HttpError) {
    const message = (error.data as ApiErrorResponse | null)?.message;
    if (Array.isArray(message)) return message.join(", ");
    if (message) return message;
    if (error.status === 503) return "Word lookup is temporarily unavailable. Try again in a moment.";
  }
  return fallback;
}

export function useWordSearch() {
  const [state, dispatch] = useReducer(searchReducer, initialSearchState);
  const latestId = useRef(0);

  const search = useCallback(async (rawQuery: string) => {
    const query = normalizeQuery(rawQuery);
    if (!query) return;
    const requestId = ++latestId.current;
    dispatch({ type: "search", query });
    try {
      const response = await searchVocabularyClient({ word: query, language: detectSearchLanguage(query) });
      dispatch({ type: "success", requestId, result: mapSearchResponse(response) });
    } catch (error) {
      dispatch({ type: "failure", requestId, message: errorMessage(error, "Unable to look up this word. Check your connection and try again.") });
    }
  }, []);

  const reset = useCallback(() => {
    latestId.current += 1;
    dispatch({ type: "reset" });
  }, []);

  const save = useCallback(
    async (bookId: string) => {
      if (state.phase !== "result" || !bookId || !canSaveWord(state.result)) return;
      dispatch({ type: "save-start" });
      try {
        const response = await saveVocabularyClient(bookId, [buildSaveCandidate(state.result)]);
        const outcome = mapSaveOutcome(response);
        if (outcome === "saved") {
          recordBookSave(bookId);
          notifyClientDataChanged();
        }
        dispatch({
          type: "save-done",
          outcome,
          message: outcome === "failed" ? response?.results?.[0]?.error || "This word couldn’t be saved. Try again." : undefined,
        });
      } catch (error) {
        dispatch({ type: "save-done", outcome: "failed", message: errorMessage(error, "This word couldn’t be saved. Try again.") });
      }
    },
    [state]
  );

  return { state, search, reset, save };
}
