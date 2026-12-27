"use client";

import { Check } from "@phosphor-icons/react";
import { BookCover } from "@/components/home/book-cover";
import { Icon } from "@/components/ui/icon";
import { ALL_BOOKS, type BookChip } from "@/lib/study-hub";
import { cn } from "@/lib/utils";

/** Swipeable books with their due counts; one is picked at a time. */
export function BookCarousel({ chips, totalDue, selected, onSelect }: { chips: BookChip[]; totalDue: number; selected: string; onSelect: (id: string) => void }) {
  if (!chips.length) return null;
  const items: BookChip[] = [{ id: ALL_BOOKS, title: "All books", due: totalDue }, ...chips];

  return (
    <div
      role="radiogroup"
      aria-label="Book to practice"
      className="-mx-4 flex snap-x snap-proximity scroll-pl-4 gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
    >
      {items.map((item, index) => {
        const active = item.id === selected;
        return (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onSelect(item.id)}
            className="grid w-24 shrink-0 snap-start gap-2 rounded-2xl text-left outline-none focus-visible:ring-3 focus-visible:ring-border focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <BookCover coverImage={item.coverImage} index={index}>
              {active ? (
                <span className="absolute right-1.5 bottom-1.5 grid size-6 place-items-center rounded-full bg-primary text-primary-foreground">
                  <Icon icon={Check} size="sm" weight="bold" />
                </span>
              ) : null}
            </BookCover>
            <span className={cn("line-clamp-2 text-sm leading-tight", active ? "font-bold text-primary" : "font-medium")}>{item.title}</span>
            <span className="-mt-1 text-xs text-muted-foreground tabular-nums">{item.due} due</span>
          </button>
        );
      })}
    </div>
  );
}
