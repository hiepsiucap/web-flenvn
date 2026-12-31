import type { StreakStatus } from "@/lib/streak-types";

export type StreakUrgency = {
  state: "at-risk" | "done" | "lost";
  lit: boolean;
  xpRemaining: number;
  message: string;
};

type UrgencyInput = Pick<
  StreakStatus,
  "currentStreak" | "dailyTarget" | "todayScore" | "completedToday"
>;

/** Decides the picker's streak line from the status the app already holds. */
export function getStreakUrgency(status: UrgencyInput): StreakUrgency {
  const target = Number(status.dailyTarget) || 0;
  const score = Number(status.todayScore) || 0;
  const xpRemaining = Math.max(0, target - score);
  if (status.completedToday || xpRemaining === 0) {
    return { state: "done", lit: false, xpRemaining: 0, message: "Goal done" };
  }
  if (status.currentStreak <= 0) {
    return {
      state: "lost",
      lit: false,
      xpRemaining,
      message: "Start a new streak",
    };
  }
  return {
    state: "at-risk",
    lit: true,
    xpRemaining,
    message: `${xpRemaining} XP to keep your streak`,
  };
}
