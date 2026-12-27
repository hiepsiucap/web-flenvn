import Image, { type StaticImageData } from "next/image";
import Link from "next/link";

import flashcards from "@/img/home/flashcards.png";
import library from "@/img/home/library.png";
import review from "@/img/home/review.png";
import shadowing from "@/img/home/shadowing.png";
import suggestions from "@/img/home/suggestions.png";

type Shortcut = { label: string; image: StaticImageData; href?: string };

const shortcuts: Shortcut[] = [
  { label: "Suggestions", image: suggestions },
  { label: "Library", image: library, href: "/library" },
  { label: "Review", image: review, href: "/review" },
  { label: "Flashcards", image: flashcards, href: "/flip-flashcards" },
  { label: "Shadowing", image: shadowing, href: "/shadowing" },
];

const itemClass =
  "flex min-h-[4.5rem] w-[4.5rem] shrink-0 snap-start flex-col items-center gap-1 rounded-xl py-1 text-xs font-medium outline-none focus-visible:ring-3 focus-visible:ring-border active:scale-95 motion-reduce:transform-none";

/** Swipeable shortcuts. "Suggestions" has no page, so it opens the Suggested words tab. */
export function ShortcutRail({ onSuggestions }: { onSuggestions: () => void }) {
  return (
    <nav
      aria-label="Shortcuts"
      className="-mx-4 flex snap-x snap-proximity gap-1 overflow-x-auto overscroll-x-contain scroll-pl-4 px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
    >
      {shortcuts.map((item) => {
        const content = (
          <>
            <Image src={item.image} alt="" width={44} height={44} className="size-11 object-contain" />
            <span>{item.label}</span>
          </>
        );
        return item.href ? (
          <Link key={item.label} href={item.href} className={itemClass}>
            {content}
          </Link>
        ) : (
          <button key={item.label} type="button" onClick={onSuggestions} className={itemClass}>
            {content}
          </button>
        );
      })}
    </nav>
  );
}
