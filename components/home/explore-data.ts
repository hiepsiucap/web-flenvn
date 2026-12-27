"use client";

import { useEffect, useState } from "react";

import {
  CLIENT_DATA_CHANGED_EVENT,
  getBooksClient,
  getDashboardShellDataClient,
  type ClientDashboardShellData,
} from "@/lib/client-api";
import type { Book } from "@/lib/dashboard-data";

export type ExploreData = {
  user: ClientDashboardShellData | null;
  books: Book[] | null;
  booksError: boolean;
};

/** Loads what the Explore home needs and refreshes when saved data changes. */
export function useExploreData(): ExploreData {
  const [data, setData] = useState<ExploreData>({ user: null, books: null, booksError: false });

  useEffect(() => {
    let active = true;
    const load = () => {
      void getDashboardShellDataClient()
        .then((user) => active && setData((current) => ({ ...current, user })))
        .catch(() => {});
      void getBooksClient()
        .then((books) => active && setData((current) => ({ ...current, books, booksError: false })))
        .catch(() => active && setData((current) => ({ ...current, booksError: true })));
    };
    load();
    window.addEventListener(CLIENT_DATA_CHANGED_EVENT, load);
    return () => {
      active = false;
      window.removeEventListener(CLIENT_DATA_CHANGED_EVENT, load);
    };
  }, []);

  return data;
}
