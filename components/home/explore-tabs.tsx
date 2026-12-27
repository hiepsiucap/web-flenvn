import { cn } from "@/lib/utils";

export type ExploreTab = "suggest" | "search";

const tabs: { id: ExploreTab; label: string }[] = [
  { id: "suggest", label: "Suggested words" },
  { id: "search", label: "Search results" },
];

/** Two text tabs sharing one sliding indicator. */
export function ExploreTabs({ value, onChange }: { value: ExploreTab; onChange: (tab: ExploreTab) => void }) {
  return (
    <div
      role="tablist"
      aria-label="Vocabulary view"
      className="relative grid grid-cols-2 border-b border-border"
      onKeyDown={(event) => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        const next: ExploreTab = event.key === "Home" || event.key === "ArrowLeft" ? "suggest" : "search";
        onChange(next);
        document.getElementById(`explore-tab-${next}`)?.focus();
      }}
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          id={`explore-tab-${tab.id}`}
          type="button"
          role="tab"
          aria-selected={value === tab.id}
          aria-controls={`explore-panel-${tab.id}`}
          tabIndex={value === tab.id ? 0 : -1}
          onClick={() => onChange(tab.id)}
          className={cn(
            "min-h-12 text-sm font-medium text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-border",
            value === tab.id && "font-bold text-primary",
          )}
        >
          {tab.label}
        </button>
      ))}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute -bottom-px left-0 h-0.5 w-1/2 rounded-full bg-primary transition-transform [transition-duration:var(--motion-standard)] motion-reduce:transition-none",
          value === "search" && "translate-x-full",
        )}
      />
    </div>
  );
}
