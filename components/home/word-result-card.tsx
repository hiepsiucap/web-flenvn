"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle, Spinner } from "@phosphor-icons/react";

import { BookPicker } from "@/components/home/book-picker";
import { CreateBookDialog } from "@/components/books/create-book-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { chooseSaveBook, readBookSaveCounts } from "@/lib/book-save-preference";
import type { Book } from "@/lib/dashboard-data";
import { canSaveWord, type SaveStatus, type WordResult } from "@/lib/vocabulary-search";

type Props = {
  result: WordResult;
  books: Book[] | null;
  booksError: boolean;
  save: SaveStatus;
  saveMessage: string;
  onSave: (bookId: string) => void;
};

export function WordResultCard({ result, books, booksError, save, saveMessage, onSave }: Props) {
  const [bookId, setBookId] = useState("");

  useEffect(() => {
    if (!books?.length) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- default to the most used book once books load
    setBookId((current) => (books.some((book) => book.id === current) ? current : chooseSaveBook(books, readBookSaveCounts())));
  }, [books]);

  const existingBook = result.existing ? books?.find((book) => book.id === result.existing?.bookId) : undefined;
  const alreadySaved = Boolean(result.existing) || save === "duplicate";
  const justSaved = save === "saved";
  const savedBook = books?.find((book) => book.id === bookId);

  return (
    <Card className="rounded-3xl bg-card [--card-spacing:--spacing(4)] sm:[--card-spacing:--spacing(5)]">
      <CardHeader className="gap-1">
        <CardTitle className="break-words text-2xl font-bold tracking-normal">{result.word}</CardTitle>
        {result.translation ? (
          <Text className="text-lg font-medium text-primary">{result.translation}</Text>
        ) : null}
      </CardHeader>
      <CardContent className="grid gap-4">
        <section aria-label="Meaning" className="grid gap-1">
          <Text className="text-base">{result.definition}</Text>
        </section>
        {result.example ? (
          <section aria-label="Example" className="grid gap-1">
            <Text className="text-base text-muted-foreground">{result.example}</Text>
            {result.exampleTranslation ? (
              <Text className="text-sm text-muted-foreground">{result.exampleTranslation}</Text>
            ) : null}
          </section>
        ) : null}

        <div className="grid gap-3 border-t border-border pt-4" aria-live="polite">
          {alreadySaved ? (
            <div className="flex items-center gap-2 text-sm font-medium">
              <Icon icon={CheckCircle} weight="fill" className="shrink-0 text-primary" />
              <span>
                Already in your library
                {existingBook ? (
                  <>
                    {" · "}
                    <Link href={`/books/${existingBook.id}`} className="underline underline-offset-4">
                      {existingBook.title}
                    </Link>
                  </>
                ) : null}
              </span>
            </div>
          ) : justSaved ? (
            <div role="status" className="flex items-center gap-2 text-sm font-medium">
              <Icon icon={CheckCircle} weight="fill" className="shrink-0 text-primary" />
              <span>Saved{savedBook ? ` to ${savedBook.title}` : ""}.</span>
            </div>
          ) : (
            <SaveControls
              result={result}
              books={books}
              booksError={booksError}
              bookId={bookId}
              onBookChange={setBookId}
              saving={save === "saving"}
              onSave={() => onSave(bookId)}
            />
          )}
          {save === "error" && saveMessage ? (
            <Alert variant="destructive">
              <AlertDescription>{saveMessage}</AlertDescription>
            </Alert>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}

function SaveControls({
  result,
  books,
  booksError,
  bookId,
  onBookChange,
  saving,
  onSave,
}: {
  result: WordResult;
  books: Book[] | null;
  booksError: boolean;
  bookId: string;
  onBookChange: (bookId: string) => void;
  saving: boolean;
  onSave: () => void;
}) {
  if (booksError) {
    return <Text className="text-sm text-destructive">Your books couldn’t be loaded, so this word can’t be saved yet. Refresh to try again.</Text>;
  }
  if (!books) {
    return <Text className="text-sm text-muted-foreground">Loading your books…</Text>;
  }
  if (!books.length) {
    return (
      <div className="grid gap-2">
        <Text className="text-sm text-muted-foreground">Create a book to save this word.</Text>
        <div>
          <CreateBookDialog books={books} />
        </div>
      </div>
    );
  }
  if (!canSaveWord(result)) {
    return <Text className="text-sm text-muted-foreground">This result has no translation, so it can’t be saved. Try searching again.</Text>;
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <BookPicker books={books} value={bookId} onChange={onBookChange} disabled={saving} />
        </div>
        <Button type="button" className="h-11 shrink-0 rounded-full px-5" disabled={!bookId || saving} onClick={onSave}>
          {saving ? <Icon icon={Spinner} className="animate-spin" /> : null}
          {saving ? "Saving…" : "Save word"}
        </Button>
      </div>
    </>
  );
}
