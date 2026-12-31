"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import {
  DAILY_GOAL_DEFAULT,
  isGoalMet,
  readProgress,
  remaining,
} from "@/lib/daily-goal";

export function DailyGoalCard({
  progress,
  goal = DAILY_GOAL_DEFAULT,
  className,
}: {
  progress: number;
  goal?: number;
  className?: string;
}) {
  const met = isGoalMet(progress, goal);
  const left = remaining(progress, goal);
  const shown = Math.min(progress, goal);
  const percent = goal > 0 ? Math.round((shown / goal) * 100) : 100;

  return (
    <div
      className={cn(
        "grid gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-left",
        className,
      )}
    >
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-bold text-foreground">
          Practice {goal} words today
        </p>
        <p
          className={cn(
            "text-xs font-semibold",
            met
              ? "text-emerald-700 dark:text-emerald-400"
              : "text-amber-700 dark:text-amber-400",
          )}
        >
          {met ? "Goal done" : `${left} to go`}
        </p>
      </div>
      <div
        role="progressbar"
        aria-label="Daily practice goal"
        aria-valuemin={0}
        aria-valuemax={goal}
        aria-valuenow={shown}
        aria-valuetext={`${shown} of ${goal} words`}
        className="h-2 w-full overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] [transition-duration:var(--motion-standard)] [transition-timing-function:var(--ease-motion-out)] motion-reduce:transition-none",
            met ? "bg-emerald-600" : "bg-amber-500",
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        {shown}/{goal} words
      </p>
    </div>
  );
}

/** Reads today's saved progress after mount (SSR-safe) and renders the card. */
export function StoredDailyGoalCard({ className }: { className?: string }) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after mount
    setProgress(readProgress());
  }, []);
  return <DailyGoalCard progress={progress} className={className} />;
}
