"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  MagnifyingGlass,
  Spinner,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/ui/icon";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalDescription,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
import { getBooksClient, notifyClientDataChanged } from "@/lib/client-api";
import type { Book } from "@/lib/dashboard-data";
import { HttpError, http } from "@/lib/http";
import {
  buildLookupFlashcard,
  lookupWord,
  type WordLookup,
  type WordMeaning,
} from "@/lib/word-lookup";
import { cn } from "@/lib/utils";

const STARTER_WORDS = [
  {
    word: "resilient",
    meaning: "Able to recover after something difficult.",
    translation: "kiên cường",
    example: "She stayed resilient through every challenge.",
  },
  {
    word: "curious",
    meaning: "Wanting to learn or know more.",
    translation: "tò mò",
    example: "Children are naturally curious about the world.",
  },
  {
    word: "thrive",
    meaning: "To grow, develop, or do well.",
    translation: "phát triển mạnh",
    example: "These plants thrive in sunlight.",
  },
];

const PENDING_SEARCH = "flen:home-word-search";

export function HomeWordSearch({
  inverse = false,
  compact = false,
}: {
  inverse?: boolean;
  compact?: boolean;
}) {
  const id = useId();
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const detailsTrigger = useRef<HTMLElement | null>(null);
  const [result, setResult] = useState<WordLookup | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  const [bookId, setBookId] = useState("");
  const [booksError, setBooksError] = useState(false);
  const [saving, setSaving] = useState<number | null>(null);
  const [saved, setSaved] = useState<number[]>([]);
  const request = useRef<AbortController | null>(null);
  const input = useRef<HTMLInputElement | null>(null);
  const saveLock = useRef(false);

  async function loadBooks() {
    try {
      const nextBooks = await getBooksClient();
      setBooks(nextBooks);
      setBookId((current) => current || nextBooks[0]?.id || "");
      setBooksError(false);
    } catch {
      setBooksError(true);
    }
  }

  async function search(text = draft, openDetails = false) {
    const word = text.trim();
    if (!word || word.length > 100 || saveLock.current) return;
    try {
      if (!localStorage.getItem("accessToken")) {
        sessionStorage.setItem(PENDING_SEARCH, word);
        window.location.assign("/?auth=login");
        return;
      }
    } catch {
      setError("Allow browser storage to sign in and search.");
      return;
    }
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setDetailsOpen(openDetails);
    setLoading(true);
    setResult(null);
    setSaved([]);
    setError("");
    input.current?.blur();
    void loadBooks();
    try {
      const nextResult = await lookupWord(word, controller.signal);
      if (controller.signal.aborted) return;
      setResult(nextResult);
    } catch {
      if (!controller.signal.aborted)
        setError("We couldn’t look up that word. Please try again.");
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  useEffect(() => {
    const resume = window.setTimeout(() => {
      try {
        const pending = sessionStorage.getItem(PENDING_SEARCH);
        if (pending && localStorage.getItem("accessToken")) {
          sessionStorage.removeItem(PENDING_SEARCH);
          setDraft(pending);
          void search(pending, true);
        }
      } catch {
        /* Normal search remains available if storage is restricted. */
      }
    }, 0);
    return () => {
      window.clearTimeout(resume);
      request.current?.abort();
    };
    // Resume the explicit lookup once after sign-in, never on a draft change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function save(meaning: WordMeaning, index: number) {
    if (!result || !bookId || saveLock.current || saved.includes(index)) return;
    saveLock.current = true;
    setSaving(index);
    setError("");
    try {
      await http.post(
        "/api/flashcards",
        buildLookupFlashcard(result, meaning, bookId),
      );
      setSaved((current) => [...current, index]);
      notifyClientDataChanged();
    } catch (cause) {
      setError(
        cause instanceof HttpError && cause.status === 409
          ? "This word is already in your vocabulary. Open your books to edit it."
          : "We couldn’t save this word. Check your book or subscription limits and try again.",
      );
    } finally {
      saveLock.current = false;
      setSaving(null);
    }
  }

  const meanings =
    result?.suggestions?.filter((meaning) => meaning.definition?.text) ?? [];
  return (
    <section
      aria-label="Word search"
      className={cn("grid gap-4", compact ? "mb-8" : "mb-12")}
    >
      <div
        className={cn(
          "grid gap-1",
          compact ? "text-left" : "text-center",
          inverse ? "text-white" : "text-foreground",
        )}
      >
        <h2 className="text-xl font-bold leading-tight sm:text-2xl">
          What word are you learning?
        </h2>
        <p
          className={cn(
            "text-sm",
            inverse ? "text-white/80" : "text-muted-foreground",
          )}
        >
          Find its meaning, hear it, and save it for later.
        </p>
      </div>
      <form
        role="search"
        className="flex min-h-14 items-center gap-2 rounded-2xl border border-border bg-card p-2 text-foreground shadow-sm shadow-foreground/5 focus-within:ring-2 focus-within:ring-border focus-within:ring-offset-2"
        onSubmit={(event) => {
          event.preventDefault();
          void search();
        }}
      >
        <Icon
          icon={MagnifyingGlass}
          className="ml-2 size-5 shrink-0 text-muted-foreground"
        />
        <Input
          ref={input}
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-label="Search for a word or phrase"
          placeholder="Search for a word or phrase…"
          maxLength={100}
          value={draft}
          disabled={saving !== null}
          onChange={(event) => setDraft(event.target.value)}
          className="h-11 min-w-0 flex-1 border-0 px-1 text-base shadow-none focus-visible:ring-0 md:text-base"
        />
        <Button
          type="submit"
          aria-label="Search"
          disabled={!draft.trim() || loading || saving !== null}
          className="h-11 shrink-0 gap-2 px-4"
        >
          <span className="hidden sm:inline">Search</span>
          <Icon
            icon={loading ? Spinner : ArrowRight}
            className={loading ? "animate-spin motion-reduce:animate-none" : ""}
          />
        </Button>
      </form>
      {loading ? (
        <p
          role="status"
          className={cn(
            "text-sm",
            inverse ? "text-white" : "text-muted-foreground",
          )}
        >
          Looking up your word…
        </p>
      ) : null}
      {error && !detailsOpen ? (
        <p
          role="alert"
          className={cn("text-sm", inverse ? "text-white" : "text-destructive")}
        >
          {error}
        </p>
      ) : null}
      {!result && !loading ? (
        <div className="grid gap-2">
          <p
            className={cn(
              "text-left text-sm font-medium",
              inverse ? "text-white/80" : "text-muted-foreground",
            )}
          >
            Words to explore
          </p>
          <div className="grid gap-2 sm:grid-cols-3">
            {STARTER_WORDS.map((suggestion) => (
              <Button
                key={suggestion.word}
                variant="outline"
                aria-label={`Explore ${suggestion.word}`}
                aria-haspopup="dialog"
                onClick={(event) => {
                  detailsTrigger.current = event.currentTarget;
                  setDraft(suggestion.word);
                  void search(suggestion.word, true);
                }}
                className="h-auto min-w-0 flex-col items-start gap-2 whitespace-normal rounded-2xl bg-card p-4 text-left text-foreground hover:bg-muted"
              >
                <span className="flex w-full items-center justify-between gap-2 text-base font-bold">
                  {suggestion.word}
                  <Icon
                    icon={ArrowRight}
                    className="shrink-0 text-muted-foreground"
                  />
                </span>
                <span className="text-sm font-normal">
                  {suggestion.meaning}{" "}
                  <span className="text-muted-foreground">
                    {suggestion.translation}
                  </span>
                </span>
                <span className="text-sm font-normal italic text-muted-foreground">
                  {suggestion.example}
                </span>
              </Button>
            ))}
          </div>
        </div>
      ) : null}
      {result ? (
        meanings.length ? (
          <Button
            variant="outline"
            aria-label={`View all meanings of ${result.word}`}
            aria-haspopup="dialog"
            onClick={(event) => {
              detailsTrigger.current = event.currentTarget;
              setDetailsOpen(true);
            }}
            className="h-auto w-full min-w-0 flex-col items-start gap-2 whitespace-normal rounded-2xl bg-card p-4 text-left text-foreground hover:bg-muted sm:p-5"
          >
            <span className="flex w-full items-start justify-between gap-3">
              <span className="wrap-anywhere text-xl font-bold">
                {result.word}
              </span>
              <Icon
                icon={ArrowRight}
                className="mt-1 shrink-0 text-muted-foreground"
              />
            </span>
            <span className="wrap-anywhere text-sm font-normal">
              {meanings[0].definition?.text}
            </span>
            {meanings[0].translation ? (
              <span className="wrap-anywhere text-sm font-normal text-muted-foreground">
                {meanings[0].translation}
              </span>
            ) : null}
            {meanings[0].example?.text ? (
              <span className="wrap-anywhere text-sm font-normal italic text-muted-foreground">
                {meanings[0].example.text}
              </span>
            ) : null}
            <span className="mt-1 text-xs font-semibold text-primary">
              View{" "}
              {meanings.length === 1
                ? "meaning"
                : `all ${meanings.length} meanings`}
            </span>
          </Button>
        ) : (
          <p
            role="status"
            className={cn(
              "text-sm",
              inverse ? "text-white" : "text-muted-foreground",
            )}
          >
            No definitions found. Try another spelling or a shorter phrase.
          </p>
        )
      ) : null}
      <Modal open={detailsOpen} onOpenChange={setDetailsOpen}>
        <ModalContent
          finalFocus={() =>
            detailsTrigger.current?.isConnected
              ? detailsTrigger.current
              : input.current
          }
          className="sm:max-w-2xl"
        >
          <ModalHeader>
            <ModalTitle className="wrap-anywhere">
              {result?.word || draft.trim()}
            </ModalTitle>
            <ModalDescription className="text-sm font-normal">
              Explore meanings and examples, then save the ones you need.
            </ModalDescription>
          </ModalHeader>
          <ModalBody>
            {loading ? (
              <p role="status" className="py-4 text-sm text-muted-foreground">
                Looking up all meanings…
              </p>
            ) : null}
            {error ? (
              <div role="alert" className="grid gap-2 text-sm">
                <p>{error}</p>
                {!result && !loading ? (
                  <Button
                    variant="outline"
                    onClick={() => void search(draft, true)}
                  >
                    Try again
                  </Button>
                ) : null}
              </div>
            ) : null}
            {result ? (
              <div
                className="grid gap-4 text-left text-foreground"
                aria-label={`Results for ${result.word}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    {result.pronunciation ? (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {result.pronunciation}
                      </p>
                    ) : null}
                  </div>
                  {result.audio?.url ? (
                    <audio
                      controls
                      preload="none"
                      src={result.audio.url}
                      aria-label={`Pronunciation of ${result.word}`}
                      className="h-10 w-full max-w-64"
                    />
                  ) : null}
                </div>
                {books.length ? (
                  <div className="grid gap-1.5">
                    <label
                      htmlFor={`${id}-book`}
                      className="text-sm font-medium"
                    >
                      Save words to
                    </label>
                    <select
                      id={`${id}-book`}
                      value={bookId}
                      disabled={saving !== null}
                      onChange={(event) => {
                        setBookId(event.target.value);
                        setSaved([]);
                      }}
                      className="h-11 w-full rounded-xl border border-border bg-background px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-border"
                    >
                      {books.map((book) => (
                        <option key={book.id} value={book.id}>
                          {book.title}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : booksError ? (
                  <Button variant="outline" onClick={() => void loadBooks()}>
                    Retry loading books
                  </Button>
                ) : (
                  <Link
                    href="/books"
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline underline-offset-4"
                  >
                    <Icon icon={BookOpen} />
                    Create a book to save words
                  </Link>
                )}
                {meanings.length ? (
                  <ol className="grid gap-3">
                    {meanings.map((meaning, index) => (
                      <li
                        key={index}
                        className="grid gap-2 rounded-xl bg-muted/30 p-3 sm:p-4"
                      >
                        {meaning.definition?.partOfSpeech ? (
                          <p className="text-xs font-semibold text-muted-foreground">
                            {meaning.definition.partOfSpeech}
                          </p>
                        ) : null}
                        <p className="wrap-anywhere text-base font-medium">
                          {meaning.definition?.text}
                        </p>
                        {meaning.translation ? (
                          <p className="wrap-anywhere text-sm">
                            {meaning.translation}
                          </p>
                        ) : null}
                        {meaning.example?.text ? (
                          <div className="grid gap-1 text-sm">
                            <p className="wrap-anywhere italic">
                              {meaning.example.text}
                            </p>
                            {meaning.example.translation ? (
                              <p className="wrap-anywhere text-muted-foreground">
                                {meaning.example.translation}
                              </p>
                            ) : null}
                          </div>
                        ) : null}
                        <Button
                          variant="outline"
                          disabled={
                            !bookId || saving !== null || saved.includes(index)
                          }
                          onClick={() => void save(meaning, index)}
                          className="mt-1 min-h-11 w-full sm:w-fit"
                        >
                          {saved.includes(index) ? (
                            <>
                              <Icon icon={Check} />
                              Saved
                            </>
                          ) : saving === index ? (
                            "Saving…"
                          ) : (
                            "Save this meaning"
                          )}
                        </Button>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No definitions found. Try another spelling or a shorter
                    phrase.
                  </p>
                )}
                <p role="status" aria-live="polite" className="sr-only">
                  {saved.length
                    ? `${saved.length} meaning saved.`
                    : `${meanings.length} meanings found.`}
                </p>
              </div>
            ) : null}
          </ModalBody>
        </ModalContent>
      </Modal>
    </section>
  );
}
