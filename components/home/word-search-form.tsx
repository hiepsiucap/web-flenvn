"use client";

import type { FormEvent } from "react";
import { ArrowRight, MagnifyingGlass, Spinner, X } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { normalizeQuery } from "@/lib/vocabulary-search";

export function WordSearchForm({
  value,
  onValueChange,
  loading,
  onSearch,
  onClear,
}: {
  value: string;
  onValueChange: (value: string) => void;
  loading: boolean;
  onSearch: (query: string) => void;
  onClear: () => void;
}) {
  const canSubmit = Boolean(normalizeQuery(value)) && !loading;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (canSubmit) onSearch(value);
  }

  return (
    <form role="search" onSubmit={submit} className="flex min-h-12 items-center gap-1 rounded-full bg-card py-1 pl-4 pr-1 text-foreground">
      <Icon icon={MagnifyingGlass} className="shrink-0 text-muted-foreground" />
      <Input
        aria-label="Search a word or phrase"
        placeholder="A word you’re curious about…"
        className="h-11 min-w-0 flex-1 border-0 bg-transparent px-2 shadow-none focus-visible:ring-0"
        maxLength={100}
        value={value}
        autoComplete="off"
        autoCapitalize="none"
        enterKeyHint="search"
        onChange={(event) => onValueChange(event.target.value)}
      />
      {value ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-11"
          aria-label="Clear search"
          onClick={() => {
            onValueChange("");
            onClear();
          }}
        >
          <Icon icon={X} />
        </Button>
      ) : null}
      <Button type="submit" size="icon" className="size-11" aria-label="Search" disabled={!canSubmit}>
        <Icon icon={loading ? Spinner : ArrowRight} className={loading ? "animate-spin" : undefined} />
      </Button>
    </form>
  );
}
