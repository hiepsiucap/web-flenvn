import { describe, expect, it } from "vitest";
import { getStreakUrgency } from "./streak-urgency";

const base = { currentStreak: 5, dailyTarget: 100, todayScore: 0, completedToday: false };

describe("getStreakUrgency", () => {
  it("lights the flame with XP still needed when the goal is unmet", () => {
    expect(getStreakUrgency({ ...base, todayScore: 40 })).toEqual({
      state: "at-risk", lit: true, xpRemaining: 60, message: "60 XP to keep your streak",
    });
  });
  it("shows rest state when the goal is met", () => {
    const r = getStreakUrgency({ ...base, todayScore: 100, completedToday: true });
    expect(r).toMatchObject({ state: "done", lit: false, message: "Goal done" });
  });
  it("shows a grey flame when the streak is lost", () => {
    const r = getStreakUrgency({ ...base, currentStreak: 0, todayScore: 30 });
    expect(r).toMatchObject({ state: "lost", lit: false, message: "Start a new streak" });
  });
  it("treats a brand-new user (zero streak, zero XP) as lost", () => {
    expect(getStreakUrgency({ ...base, currentStreak: 0 }).state).toBe("lost");
  });
  it("never reports negative XP over the goal", () => {
    const r = getStreakUrgency({ ...base, todayScore: 130 });
    expect(r).toMatchObject({ state: "done", xpRemaining: 0 });
  });
  it("keeps done when completed even if streak is zero", () => {
    expect(getStreakUrgency({ ...base, currentStreak: 0, completedToday: true, todayScore: 100 }).state).toBe("done");
  });
});

describe("getStreakUrgency bad numbers", () => {
  it("treats NaN or missing values as zero instead of printing NaN", () => {
    const result = getStreakUrgency({ currentStreak: 3, dailyTarget: 100, todayScore: Number.NaN, completedToday: false });
    expect(result.message).toBe("100 XP to keep your streak");
  });
});
