import Link from "next/link";

import { Button } from "@/components/ui/button";
import { heroCopy } from "@/lib/study-hub";

/** The one action on Study: start practice for the chosen book, or say why not. */
export function PlayGame({ due, hasCards, bookTitle, href }: { due: number; hasCards: boolean; bookTitle?: string; href: string }) {
  const copy = heroCopy(due, hasCards, bookTitle);

  if (copy.canStart) {
    return (
      <Button render={<Link href={href} />} nativeButton={false} className="h-14 w-full gap-3 text-base font-bold">
        Play game
        <span className="grid min-w-6 place-items-center rounded-full bg-white/20 px-1.5 text-sm tabular-nums">{due}</span>
      </Button>
    );
  }

  return (
    <div className="grid justify-items-center gap-3 py-4 text-center">
      <div>
        <h2 className="text-base font-bold">{copy.title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{copy.line}</p>
      </div>
      <Button render={<Link href={hasCards ? "/library" : "/home"} />} nativeButton={false} variant="outline" className="h-11 px-6">
        {hasCards ? "Open Library" : "Explore words"}
      </Button>
    </div>
  );
}
