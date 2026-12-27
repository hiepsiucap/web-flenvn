"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MagnifyingGlass } from "@phosphor-icons/react";

import { bookArt } from "@/components/home/book-art";
import { CreateBookDialog } from "@/components/books/create-book-dialog";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { listBookGroups } from "@/lib/book-hierarchy";
import { CLIENT_DATA_CHANGED_EVENT, getBooksClient } from "@/lib/client-api";
import type { Book } from "@/lib/dashboard-data";

type Sort = "recent" | "title";
const SORT_LABEL: Record<Sort, string> = { recent: "Recently added", title: "Title A–Z" };

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

/** Phone Library: search, sort and a two-column grid of books. Desktop keeps /books. */
export function LibraryMobile() {
  const [books, setBooks] = useState<Book[] | null>(null);
  const [error, setError] = useState(false);
  const [loadKey, setLoadKey] = useState(0);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("recent");

  useEffect(() => {
    let active = true;
    const load = () => {
      setError(false);
      void getBooksClient()
        .then((data) => active && setBooks(data))
        .catch(() => active && setError(true));
    };
    load();
    window.addEventListener(CLIENT_DATA_CHANGED_EVENT, load);
    return () => {
      active = false;
      window.removeEventListener(CLIENT_DATA_CHANGED_EVENT, load);
    };
  }, [loadKey]);

  const groups = useMemo(() => {
    if (!books) return [];
    const text = query.trim().toLowerCase();
    const all = listBookGroups(books).filter(({ book }) => !text || book.title.toLowerCase().includes(text));
    return sort === "title" ? [...all].sort((a, b) => a.book.title.localeCompare(b.book.title, undefined, { sensitivity: "base" })) : all;
  }, [books, query, sort]);

  if (error && !books) {
    return (
      <EmptyState
        illustration="connection"
        title="Library unavailable"
        description="Unable to load your books. Check your connection and try again."
        action={<Button onClick={() => setLoadKey((key) => key + 1)}>Try again</Button>}
      />
    );
  }

  if (!books) {
    return (
      <div role="status" aria-label="Loading library" className="mx-auto grid w-full max-w-2xl gap-5">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-12 rounded-full" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="aspect-[4/5] rounded-2xl" />
          <Skeleton className="aspect-[4/5] rounded-2xl" />
        </div>
      </div>
    );
  }

  const topLevel = listBookGroups(books).length;

  return (
    <div className="mx-auto grid w-full max-w-2xl gap-5">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Library</h1>
          <p className="text-sm text-muted-foreground">{plural(topLevel, "book")} · Your growing collection</p>
        </div>
        <CreateBookDialog books={books} iconOnly triggerLabel="New book" triggerClassName="size-11" />
      </header>

      {books.length ? (
        <>
          <div className="relative">
            <Icon icon={MagnifyingGlass} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" aria-label="Find a book" placeholder="Find a book" value={query} onChange={(event) => setQuery(event.target.value)} className="h-12 rounded-full pl-11" />
          </div>

          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-medium text-muted-foreground">Your books</h2>
            <Select value={sort} onValueChange={(next) => next && setSort(next as Sort)}>
              <SelectTrigger className="data-[size=default]:h-11 w-auto min-w-40" aria-label="Sort books">
                <span>{SORT_LABEL[sort]}</span>
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(SORT_LABEL) as Sort[]).map((key) => (
                  <SelectItem key={key} value={key}>
                    {SORT_LABEL[key]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {groups.length ? (
            <ul className="grid grid-cols-2 gap-4">
              {groups.map(({ book, subBooks }, index) => (
                <li key={book.id}>
                  <Link href={`/books/${book.id}`} className="grid gap-2 rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-border focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                    <span className="grid aspect-square place-items-center rounded-2xl bg-card">
                      <Image src={bookArt(index)} alt="" width={96} height={96} className="size-24 object-contain" />
                    </span>
                    <span className="truncate text-base font-bold">{book.title}</span>
                    <span className="-mt-1 text-sm text-muted-foreground">
                      {plural(book.totalCards, "card")}
                      {subBooks.length ? ` · ${plural(subBooks.length, "sub-book")}` : ""}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-sm text-muted-foreground">No books match “{query.trim()}”.</p>
          )}
        </>
      ) : (
        <EmptyState variant="panel" title="No books yet" description="Create a book to start saving words." action={<CreateBookDialog books={books} />} />
      )}
    </div>
  );
}
