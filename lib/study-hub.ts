import type { Book, ReviewDueBook } from "@/lib/dashboard-data";

export const ALL_BOOKS = "all";

type DueBook = Pick<ReviewDueBook, "bookId" | "id" | "dueForReview">;
type BookNode = Pick<Book, "id" | "title" | "totalCards" | "coverImage"> & { parentBookId?: string | null };

function dueId(book: DueBook) {
  return book.bookId ?? book.id ?? "";
}

/** A book plus every book nested under it, matching how the review runner scopes a book. */
export function bookScopeIds(bookId: string, books: Pick<BookNode, "id" | "parentBookId">[]) {
  const ids = new Set([bookId]);
  let previousSize = 0;
  while (ids.size !== previousSize) {
    previousSize = ids.size;
    for (const book of books) {
      if (book.parentBookId && ids.has(book.parentBookId)) ids.add(book.id);
    }
  }
  return ids;
}

/** Cards due in the whole library, or in one book and its nested books. */
export function dueCountFor(selected: string, dueBooks: DueBook[], books: BookNode[]) {
  if (selected === ALL_BOOKS) return dueBooks.reduce((sum, book) => sum + Math.max(0, book.dueForReview), 0);
  const ids = bookScopeIds(selected, books);
  return dueBooks.reduce((sum, book) => (ids.has(dueId(book)) ? sum + Math.max(0, book.dueForReview) : sum), 0);
}

export type BookChip = { id: string; title: string; due: number; coverImage?: string | null };

/** Top-level books that hold cards, most due first, then by title. */
export function buildBookChips(dueBooks: DueBook[], books: BookNode[]): BookChip[] {
  return books
    .filter((book) => !book.parentBookId && book.totalCards > 0)
    .map((book) => ({ id: book.id, title: book.title, due: dueCountFor(book.id, dueBooks, books), coverImage: book.coverImage }))
    .sort((a, b) => b.due - a.due || a.title.localeCompare(b.title));
}

/** Falls back to all books when the selected book no longer exists. */
export function resolveSelection(selected: string, chips: BookChip[]) {
  return selected === ALL_BOOKS || chips.some((chip) => chip.id === selected) ? selected : ALL_BOOKS;
}

export function reviewHref(selected: string) {
  return selected === ALL_BOOKS ? "/review" : `/review?bookId=${encodeURIComponent(selected)}`;
}

export type HeroCopy = { title: string; line: string; canStart: boolean };

export function heroCopy(due: number, hasCards: boolean, bookTitle?: string): HeroCopy {
  if (due > 0) {
    const noun = due === 1 ? "word is" : "words are";
    return {
      title: `${due} ${noun} waiting`,
      line: "Review today's words to keep your streak going.",
      canStart: true,
    };
  }
  if (!hasCards) return { title: "No words yet", line: "Save words in Explore or Library, then come back to practice.", canStart: false };
  return {
    title: bookTitle ? `Nothing due in ${bookTitle}` : "You're all caught up",
    line: "Pick another book, or try Flip cards or Shadowing below.",
    canStart: false,
  };
}

export type ChestProgress = { score: number; target: number; percent: number; done: boolean };

export function chestProgress(status: { todayScore: number; dailyTarget: number } | null): ChestProgress {
  const target = Math.max(1, status?.dailyTarget ?? 100);
  const score = Math.max(0, status?.todayScore ?? 0);
  return { score, target, percent: Math.min(100, Math.round((score / target) * 100)), done: score >= target };
}
