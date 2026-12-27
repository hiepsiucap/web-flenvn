"use client";

import { useState, type FormEvent, type Ref } from "react";
import { ArrowRight, CheckCircle, Spinner } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import Image from "next/image";

import { bookArt } from "@/components/home/book-art";
import type { TopicSuggestion, SuggestionSave } from "@/components/home/use-topic-suggestions";

type Props = {
  inputRef: Ref<HTMLInputElement>;
  phase: "idle" | "loading" | "error" | "empty" | "ready";
  topic: string;
  items: TopicSuggestion[];
  saves: Record<string, SuggestionSave>;
  message: string;
  canSave: boolean;
  onSuggest: (topic: string) => void;
  onSave: (item: TopicSuggestion) => void;
};

const TOPICS = ["Job interviews", "Travel", "Food"];

export function SuggestedWords({ inputRef, phase, topic, items, saves, message, canSave, onSuggest, onSave }: Props) {
  const [value, setValue] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (value.trim()) onSuggest(value);
  }

  return (
    <div className="grid gap-4">
      <form onSubmit={submit} className="flex min-h-12 items-center gap-1 rounded-full border border-border bg-card py-1 pl-4 pr-1">
        <Input
          ref={inputRef}
          aria-label="Topic for word suggestions"
          placeholder="What do you want to learn?"
          className="h-11 min-w-0 flex-1 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
          maxLength={80}
          value={value}
          autoComplete="off"
          enterKeyHint="search"
          onChange={(event) => setValue(event.target.value)}
        />
        <Button type="submit" size="icon" className="size-11" aria-label="Suggest words" disabled={!value.trim() || phase === "loading"}>
          <Icon icon={phase === "loading" ? Spinner : ArrowRight} className={phase === "loading" ? "animate-spin" : undefined} />
        </Button>
      </form>

      {phase === "idle" ? (
        <div className="flex flex-wrap gap-2" aria-label="Example topics">
          {TOPICS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setValue(item);
                onSuggest(item);
              }}
              className="min-h-11 rounded-full bg-muted px-4 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-border"
            >
              {item}
            </button>
          ))}
        </div>
      ) : null}

      <div aria-live="polite" className="grid gap-3">
        {phase === "ready" ? <Text className="text-sm text-muted-foreground">{topic ? `Words for “${topic}”` : "Saved for you"}</Text> : null}
        {phase === "loading" ? <Text className="text-sm text-muted-foreground">Finding words for “{topic}”…</Text> : null}
        {phase === "error" ? <Text className="text-sm text-destructive">{message}</Text> : null}
        {phase === "empty" ? <Text className="text-sm text-muted-foreground">No words found for “{topic}”. Try another topic.</Text> : null}
        {phase === "ready" && !canSave ? <Text className="text-sm text-muted-foreground">Create a book in Library to save these words.</Text> : null}
      </div>

      {phase === "ready" ? (
        <ul className="grid grid-cols-2 gap-3">
          {items.map((item, index) => {
            const state = saves[item.id] ?? "idle";
            const done = state === "saved" || state === "duplicate" || item.alreadyExists;
            return (
              <li key={item.id} className="grid content-between gap-3 rounded-2xl border border-border bg-card p-3">
                <div className="min-w-0">
                  {item.imageUrl ? (
                    <div
                      role="img"
                      aria-label={item.word}
                      className="mb-3 h-24 rounded-xl bg-muted bg-cover bg-center"
                      style={{ backgroundImage: `url("${item.imageUrl}")` }}
                    />
                  ) : (
                    <div className="mb-3 grid h-24 place-items-center rounded-xl bg-muted">
                      <Image src={bookArt(index)} alt="" width={64} height={64} className="size-16 object-contain" />
                    </div>
                  )}
                  <p className="truncate text-base font-bold">{item.word}</p>
                  <p className="truncate text-sm text-muted-foreground">{item.translation}</p>
                  {item.imageUrl && item.imageCredit ? (
                    <a
                      href={item.imageSourceUrl || "https://www.pexels.com"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block truncate text-xs text-muted-foreground underline-offset-2 hover:underline"
                    >
                      Photo by {item.imageCredit} on Pexels
                    </a>
                  ) : null}
                </div>
                {done ? (
                  <p className="flex min-h-11 items-center justify-center gap-1.5 text-sm font-medium text-muted-foreground">
                    <Icon icon={CheckCircle} weight="fill" className="text-primary" />
                    {item.alreadyExists && state === "idle" ? "In library" : "Saved"}
                  </p>
                ) : (
                  <Button
                    type="button"
                    variant="secondary"
                    className="h-11 w-full"
                    disabled={!canSave || state === "saving"}
                    onClick={() => onSave(item)}
                  >
                    {state === "saving" ? <Icon icon={Spinner} className="animate-spin" /> : null}
                    {state === "failed" ? "Try again" : "+ Save"}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
