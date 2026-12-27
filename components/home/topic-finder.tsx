import { Sparkle } from "@phosphor-icons/react";

import { Icon } from "@/components/ui/icon";

/** Floating shortcut to the topic field in the Suggested words tab. */
export function TopicFinder({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] left-4 z-40 flex h-12 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-bold text-primary shadow-md shadow-foreground/10 outline-none focus-visible:ring-3 focus-visible:ring-border focus-visible:ring-offset-2 focus-visible:ring-offset-background lg:bottom-6 lg:left-auto lg:right-24"
    >
      <Icon icon={Sparkle} className="text-primary" />
      Find words for a topic
    </button>
  );
}
