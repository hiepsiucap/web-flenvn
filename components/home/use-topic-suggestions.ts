"use client";

import { useCallback, useRef, useState } from "react";

import { HttpError, http } from "@/lib/http";
import type { ApiEnvelope, ApiErrorResponse } from "@/lib/auth-types";
import { notifyClientDataChanged, saveVocabularyClient } from "@/lib/client-api";
import { recordBookSave } from "@/lib/book-save-preference";
import { mapSaveOutcome, unwrapEnvelope, type SaveOutcome } from "@/lib/vocabulary-search";

export type TopicSuggestion = {
  id: string;
  word: string;
  translation: string;
  definition: string;
  example: string;
  imageUrl: string;
  alreadyExists: boolean;
};

export type SuggestionSave = "idle" | "saving" | SaveOutcome;

type Phase = "idle" | "loading" | "error" | "empty" | "ready";

type RawSuggestion = {
  id?: string;
  status?: "new" | "saved" | "dismissed";
  word?: string;
  translation?: string;
  definition?: string;
  example?: string;
  imageUrl?: string;
  alreadyExists?: boolean;
};
type RawResponse = { suggestions?: RawSuggestion[] };

function mapSuggestions(raw: RawSuggestion[]): TopicSuggestion[] {
  return raw
    .filter((item) => item.word && item.status !== "dismissed")
    .map((item, index) => ({
      id: item.id ?? `${item.word}-${index}`,
      word: item.word ?? "",
      translation: item.translation ?? "",
      definition: item.definition ?? "",
      example: item.example ?? "",
      imageUrl: item.imageUrl ?? "",
      alreadyExists: item.status === "saved" || Boolean(item.alreadyExists),
    }));
}

function errorMessage(error: unknown) {
  if (error instanceof HttpError) {
    const message = (error.data as ApiErrorResponse | null)?.message;
    if (Array.isArray(message)) return message.join(", ");
    if (message) return message;
  }
  return "Couldn’t get suggestions. Check your connection and try again.";
}

/** Topic-based word suggestions plus one-tap saving into a chosen book. */
export function useTopicSuggestions() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [topic, setTopic] = useState("");
  const [items, setItems] = useState<TopicSuggestion[]>([]);
  const [saves, setSaves] = useState<Record<string, SuggestionSave>>({});
  const [message, setMessage] = useState("");
  const latest = useRef(0);

  const suggest = useCallback(async (rawTopic: string) => {
    const next = rawTopic.trim();
    if (!next) return;
    const requestId = ++latest.current;
    setTopic(next);
    setMessage("");
    setPhase("loading");
    try {
      const response = await http.post<ApiEnvelope<RawResponse> | RawResponse>("/api/words/suggest-topic", {
        topic: next,
        level: "beginner",
        limit: 12,
        targetLanguage: "vi",
      });
      if (requestId !== latest.current) return;
      const list = mapSuggestions(unwrapEnvelope(response)?.suggestions ?? []);
      setItems(list);
      setSaves({});
      setPhase(list.length ? "ready" : "empty");
    } catch (error) {
      if (requestId !== latest.current) return;
      setMessage(errorMessage(error));
      setPhase("error");
    }
  }, []);

  /** Shows the suggestions kept on the server; only generates new ones when there are none. */
  const load = useCallback(
    async (fallbackTopic: string) => {
      const requestId = ++latest.current;
      setPhase("loading");
      setMessage("");
      try {
        const response = await http.get<ApiEnvelope<RawSuggestion[]> | RawSuggestion[]>("/api/words/suggestions?status=new&limit=12");
        if (requestId !== latest.current) return;
        const list = mapSuggestions(unwrapEnvelope(response) ?? []);
        if (list.length) {
          setTopic("");
          setItems(list);
          setSaves({});
          setPhase("ready");
          return;
        }
      } catch {
        if (requestId !== latest.current) return;
      }
      if (fallbackTopic) await suggest(fallbackTopic);
      else setPhase("idle");
    },
    [suggest],
  );

  const save = useCallback(
    async (item: TopicSuggestion, bookId: string) => {
      if (!bookId) return;
      setSaves((current) => ({ ...current, [item.id]: "saving" }));
      let outcome: SaveOutcome = "failed";
      try {
        const response = await saveVocabularyClient(bookId, [
          {
            text: item.word,
            type: "word",
            translation: item.translation,
            definition: item.definition,
            ...(item.example ? { example: item.example } : {}),
          },
        ]);
        outcome = mapSaveOutcome(response);
        if (outcome === "saved") {
          recordBookSave(bookId);
          notifyClientDataChanged();
        }
        if (outcome !== "failed") {
          // Keep it out of the "new" list next time; the word is already saved, so a failure here is harmless.
          void http.patch(`/api/words/suggestions/${encodeURIComponent(item.id)}`, { status: "saved" }).catch(() => {});
        }
      } catch {
        outcome = "failed";
      }
      setSaves((current) => ({ ...current, [item.id]: outcome }));
    },
    [],
  );

  return { phase, topic, items, saves, message, suggest, load, save };
}
