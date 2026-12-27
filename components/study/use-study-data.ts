"use client";

import { useCallback, useEffect, useState } from "react";

import {
  CLIENT_DATA_CHANGED_EVENT,
  getBooksClient,
  getDashboardShellDataClient,
  getReviewDueBooksClient,
} from "@/lib/client-api";
import type { Book, ReviewDueBook } from "@/lib/dashboard-data";

export type StudyData = {
  books: Book[];
  dueBooks: ReviewDueBook[];
  exp: number;
  streak: number;
};

export type StudyDataState =
  | { phase: "loading" }
  | { phase: "error" }
  | { phase: "ready"; data: StudyData };

/** Loads due counts, books and profile numbers for the Study hub; refreshes when saved data changes. */
export function useStudyData(): { state: StudyDataState; retry: () => void } {
  const [state, setState] = useState<StudyDataState>({ phase: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const load = () => {
      void Promise.all([
        getReviewDueBooksClient(),
        getBooksClient(),
        getDashboardShellDataClient().catch(() => null),
      ])
        .then(([due, books, user]) => {
          if (!active) return;
          setState({
            phase: "ready",
            data: { books, dueBooks: due.books ?? [], exp: user?.exp ?? 0, streak: user?.streak ?? 0 },
          });
        })
        .catch(() => {
          // Keep showing what we already have if a background refresh fails.
          if (active) setState((current) => (current.phase === "ready" ? current : { phase: "error" }));
        });
    };
    load();
    window.addEventListener(CLIENT_DATA_CHANGED_EVENT, load);
    return () => {
      active = false;
      window.removeEventListener(CLIENT_DATA_CHANGED_EVENT, load);
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ phase: "loading" });
    setAttempt((value) => value + 1);
  }, []);

  return { state, retry };
}
