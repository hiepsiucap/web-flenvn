import { describe, expect, it } from "vitest";

import {
  DAILY_GOAL_STORAGE_KEY,
  addProgress,
  isGoalMet,
  readProgress,
  remaining,
  todayKey,
  type DailyGoalStorage,
} from "./daily-goal";

function memoryStorage(initial?: string): DailyGoalStorage & { raw: () => string | null } {
  let value: string | null = initial ?? null;
  return {
    getItem: () => value,
    setItem: (_key, next) => {
      value = next;
    },
    raw: () => value,
  };
}

const day1 = new Date(2026, 0, 9, 23, 59);
const day2 = new Date(2026, 0, 10, 0, 1);

describe("daily goal", () => {
  it("builds a zero-padded local date key", () => {
    expect(todayKey(new Date(2026, 0, 9))).toBe("2026-01-09");
  });

  it("accumulates progress within a day and resets the next day", () => {
    const storage = memoryStorage();
    expect(addProgress(2, storage, day1)).toBe(2);
    expect(addProgress(3, storage, day1)).toBe(5);
    expect(readProgress(storage, day1)).toBe(5);
    expect(readProgress(storage, day2)).toBe(0);
    expect(addProgress(1, storage, day2)).toBe(1);
  });

  it("ignores non-positive additions", () => {
    const storage = memoryStorage();
    expect(addProgress(0, storage, day1)).toBe(0);
    expect(addProgress(-3, storage, day1)).toBe(0);
    expect(storage.raw()).toBeNull();
  });

  it("survives corrupt or malformed storage", () => {
    for (const bad of ["{oops", "null", "[]", '{"date":"x"}', `{"date":"${todayKey(day1)}","count":"9"}`, `{"date":"${todayKey(day1)}","count":-4}`]) {
      expect(readProgress(memoryStorage(bad), day1)).toBe(0);
    }
    expect(addProgress(2, memoryStorage("{oops"), day1)).toBe(2);
  });

  it("is safe without storage (SSR) or when storage throws", () => {
    expect(readProgress(null, day1)).toBe(0);
    expect(addProgress(2, null, day1)).toBe(2);
    const throwing: DailyGoalStorage = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("full");
      },
    };
    expect(readProgress(throwing, day1)).toBe(0);
    expect(addProgress(2, throwing, day1)).toBe(2);
  });

  it("uses the shared storage key", () => {
    const storage = memoryStorage();
    addProgress(1, storage, day1);
    expect(JSON.parse(storage.raw()!)).toEqual({ date: "2026-01-09", count: 1 });
    expect(DAILY_GOAL_STORAGE_KEY).toBe("flenvn:daily-goal");
  });

  it("computes goal state", () => {
    expect(isGoalMet(4)).toBe(false);
    expect(isGoalMet(5)).toBe(true);
    expect(isGoalMet(2, 2)).toBe(true);
    expect(remaining(2)).toBe(3);
    expect(remaining(9)).toBe(0);
  });
});
