"use client";

import { useState } from "react";

import { BookCarousel } from "@/components/study/book-carousel";
import { PlayGame } from "@/components/study/play-game";
import { StudySkeleton } from "@/components/study/study-skeleton";
import { useStudyData } from "@/components/study/use-study-data";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ALL_BOOKS, buildBookChips, dueCountFor, resolveSelection, reviewHref } from "@/lib/study-hub";

export function StudyHub() {
  const { state, retry } = useStudyData();
  const [selected, setSelected] = useState(ALL_BOOKS);

  if (state.phase === "loading") return <StudySkeleton />;
  if (state.phase === "error") {
    return (
      <EmptyState
        illustration="connection"
        title="Study unavailable"
        description="We couldn't load your due words. Check your connection and try again."
        action={<Button onClick={retry}>Try again</Button>}
      />
    );
  }

  const { books, dueBooks } = state.data;
  const chips = buildBookChips(dueBooks, books);
  const active = resolveSelection(selected, chips);
  const due = dueCountFor(active, dueBooks, books);
  const hasCards = books.some((book) => book.totalCards > 0);
  const activeTitle = active === ALL_BOOKS ? undefined : chips.find((chip) => chip.id === active)?.title;

  return (
    <div className="mx-auto grid w-full max-w-2xl gap-6">
      <header className="flex items-baseline justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">Study</h1>
        <p className="text-sm text-muted-foreground">Make your words stick</p>
      </header>
      <BookCarousel chips={chips} totalDue={dueCountFor(ALL_BOOKS, dueBooks, books)} selected={active} onSelect={setSelected} />
      <PlayGame due={due} hasCards={hasCards} bookTitle={activeTitle} href={reviewHref(active)} />
    </div>
  );
}
