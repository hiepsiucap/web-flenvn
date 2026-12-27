"use client";

import { useCallback, useEffect, useState } from "react";

const KEY = "flen:recent-searches";
const MAX = 6;

function read(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string").slice(0, MAX) : [];
  } catch {
    return [];
  }
}

/** The last few words this person looked up, kept on this device. */
export function useRecentWords() {
  const [words, setWords] = useState<string[]>([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after mount
    setWords(read());
  }, []);

  const remember = useCallback((word: string) => {
    const clean = word.trim();
    if (!clean) return;
    const next = [clean, ...read().filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, MAX);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable: keep the in-memory list only */
    }
    setWords(next);
  }, []);

  return { words, remember };
}
