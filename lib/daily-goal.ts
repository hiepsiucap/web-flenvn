export const DAILY_GOAL_DEFAULT = 5;
export const DAILY_GOAL_STORAGE_KEY = "flenvn:daily-goal";

export type DailyGoalStorage = Pick<Storage, "getItem" | "setItem">;
export type DailyGoalProgress = { date: string; count: number };

/** Local calendar date, e.g. "2026-01-09". */
export function todayKey(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function defaultStorage(): DailyGoalStorage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

/** Words practiced today. Returns 0 on SSR, a new day, or corrupt data. */
export function readProgress(
  storage: DailyGoalStorage | null = defaultStorage(),
  now: Date = new Date(),
): number {
  if (!storage) return 0;
  try {
    const raw = storage.getItem(DAILY_GOAL_STORAGE_KEY);
    if (!raw) return 0;
    const data = JSON.parse(raw) as Partial<DailyGoalProgress> | null;
    if (!data || data.date !== todayKey(now)) return 0;
    const count = data.count;
    return typeof count === "number" && Number.isFinite(count) && count > 0
      ? Math.floor(count)
      : 0;
  } catch {
    return 0;
  }
}

/** Adds `words` (ignored if not positive) to today's total and returns it. */
export function addProgress(
  words: number,
  storage: DailyGoalStorage | null = defaultStorage(),
  now: Date = new Date(),
): number {
  const current = readProgress(storage, now);
  if (!Number.isFinite(words) || words <= 0) return current;
  const next = current + Math.floor(words);
  if (!storage) return next;
  try {
    const value: DailyGoalProgress = { date: todayKey(now), count: next };
    storage.setItem(DAILY_GOAL_STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Storage full or blocked: progress just isn't persisted.
  }
  return next;
}

export function isGoalMet(progress: number, goal: number = DAILY_GOAL_DEFAULT): boolean {
  return progress >= goal;
}

export function remaining(progress: number, goal: number = DAILY_GOAL_DEFAULT): number {
  return Math.max(0, goal - progress);
}
