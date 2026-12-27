"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { WarningCircle } from "@phosphor-icons/react";

import { ExploreBanner } from "@/components/home/explore-banner";
import { ExploreTabs, type ExploreTab } from "@/components/home/explore-tabs";
import { ShortcutRail } from "@/components/home/shortcut-rail";
import { SuggestedWords } from "@/components/home/suggested-words";
import { TopicFinder } from "@/components/home/topic-finder";
import { WordResultCard } from "@/components/home/word-result-card";
import { WordSearchForm } from "@/components/home/word-search-form";
import { useExploreData } from "@/components/home/explore-data";
import { useRecentWords } from "@/components/home/use-recent-words";
import { useTopicSuggestions, type TopicSuggestion } from "@/components/home/use-topic-suggestions";
import { useWordSearch } from "@/components/home/use-word-search";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/ui/text";
import { chooseSaveBook, readBookSaveCounts } from "@/lib/book-save-preference";
import { normalizeQuery } from "@/lib/vocabulary-search";

export function ExploreHome() {
  const { user, books, booksError } = useExploreData();
  const { state, search, reset, save } = useWordSearch();
  const suggestions = useTopicSuggestions();
  const recent = useRecentWords();
  const [tab, setTab] = useState<ExploreTab>("suggest");
  const [query, setQuery] = useState("");
  const [topicFormOpen, setTopicFormOpen] = useState(false);

  const saveBookId = useMemo(() => (books?.length ? chooseSaveBook(books, readBookSaveCounts()) : ""), [books]);

  // Show what the server kept for this person; if there is nothing yet, start from the book they save to most.
  const { phase: suggestPhase, load: loadSuggestions } = suggestions;
  const startTopic = books?.find((book) => book.id === saveBookId)?.title ?? "";
  const started = useRef(false);
  useEffect(() => {
    if (started.current || books === null || suggestPhase !== "idle") return;
    started.current = true;
    void loadSuggestions(startTopic);
  }, [books, startTopic, suggestPhase, loadSuggestions]);

  const runSearch = useCallback(
    (raw: string) => {
      const word = normalizeQuery(raw);
      if (!word) return;
      setQuery(word);
      setTab("search");
      recent.remember(word);
      void search(word);
    },
    [recent, search],
  );

  const openSuggestions = useCallback(() => {
    setTab("suggest");
    setTopicFormOpen(true);
  }, []);

  return (
    <div className="mx-auto grid w-full max-w-2xl gap-4 pb-4">
      <ExploreBanner user={user}>
        <WordSearchForm value={query} onValueChange={setQuery} loading={state.phase === "loading"} onSearch={runSearch} onClear={reset} />
      </ExploreBanner>

      <ShortcutRail onSuggestions={openSuggestions} />
      <ExploreTabs value={tab} onChange={setTab} />

      <section id="explore-panel-suggest" role="tabpanel" aria-labelledby="explore-tab-suggest" hidden={tab !== "suggest"}>
        <SuggestedWords
          formOpen={topicFormOpen}
          onFormOpenChange={setTopicFormOpen}
          phase={suggestions.phase}
          topic={suggestions.topic}
          items={suggestions.items}
          saves={suggestions.saves}
          message={suggestions.message}
          canSave={Boolean(saveBookId)}
          onSuggest={(topic) => void suggestions.suggest(topic)}
          onSave={(item: TopicSuggestion) => void suggestions.save(item, saveBookId)}
        />
      </section>

      <section id="explore-panel-search" role="tabpanel" aria-labelledby="explore-tab-search" hidden={tab !== "search"} className="grid gap-4">
        <div aria-live="polite" className="grid gap-3">
          {state.phase === "loading" ? (
            <div role="status" aria-label={`Looking up ${state.query}`} className="grid gap-3 rounded-3xl border border-border bg-card p-5">
              <Skeleton className="h-7 w-40" />
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-11 w-full rounded-full" />
            </div>
          ) : null}

          {state.phase === "error" ? (
            <div role="alert" className="grid justify-items-center gap-3 rounded-3xl border border-border bg-card p-6 text-center">
              <Icon icon={WarningCircle} className="size-8 text-destructive" />
              <Text className="text-sm">{state.message}</Text>
              <Button type="button" variant="outline" className="h-11" onClick={() => void search(state.query)}>
                Try again
              </Button>
            </div>
          ) : null}

          {state.phase === "empty" ? (
            <div className="grid justify-items-center gap-1 px-4 py-6 text-center">
              <Text className="text-base font-bold">No results for “{state.query}”</Text>
              <Text className="text-sm text-muted-foreground">Check the spelling or try another word.</Text>
            </div>
          ) : null}

          {state.phase === "result" ? (
            <WordResultCard
              key={`${state.requestId}`}
              result={state.result}
              books={books}
              booksError={booksError}
              save={state.save}
              saveMessage={state.saveMessage}
              onSave={(bookId) => void save(bookId)}
            />
          ) : null}
        </div>

        {state.phase === "idle" || state.phase === "result" ? (
          <div className="grid gap-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-bold">Follow your curiosity</h2>
              <button type="button" onClick={openSuggestions} className="min-h-11 rounded-full px-2 text-sm font-medium text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-border">
                Get suggestions
              </button>
            </div>
            {recent.words.length ? (
              <ul className="flex flex-wrap gap-2" aria-label="Recent searches">
                {recent.words.map((word) => (
                  <li key={word}>
                    <button type="button" onClick={() => runSearch(word)} className="min-h-11 rounded-full bg-muted px-4 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-border">
                      {word}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </section>

      <TopicFinder onOpen={openSuggestions} />
    </div>
  );
}
