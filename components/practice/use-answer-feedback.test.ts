import { describe, expect, it } from "vitest";

import {
  answerFeedbackReducer as reduce,
  hapticKindForAnswer,
  initialAnswerFeedback as init,
} from "./use-answer-feedback";

describe("answerFeedbackReducer", () => {
  it("grows combo on right answers and tracks xp and key", () => {
    const a = reduce(init, { type: "answer", outcome: "right", xp: 80 });
    const b = reduce(a, { type: "answer", outcome: "right", xp: 60 });
    expect(b).toEqual({ combo: 2, lastResult: "right", key: 2, xp: 60 });
  });

  it("resets combo and xp on a wrong answer but keeps key increasing", () => {
    const a = reduce(init, { type: "answer", outcome: "right", xp: 50 });
    const b = reduce(a, { type: "answer", outcome: "wrong", xp: 99 });
    expect(b).toEqual({ combo: 0, lastResult: "wrong", key: 2, xp: 0 });
  });

  it("keeps combo on a skip, gives no xp, and still bumps key", () => {
    const a = reduce(init, { type: "answer", outcome: "right", xp: 50 });
    const b = reduce(a, { type: "answer", outcome: "skipped", xp: 99 });
    expect(b).toEqual({ combo: 1, lastResult: "skipped", key: 2, xp: 0 });
    const c = reduce(b, { type: "answer", outcome: "right", xp: 10 });
    expect(c.combo).toBe(2);
  });

  it("reset returns to the initial state", () => {
    const a = reduce(init, { type: "answer", outcome: "right", xp: 10 });
    expect(reduce(a, { type: "reset" })).toEqual(init);
  });
});

describe("hapticKindForAnswer", () => {
  it("maps outcomes and combo tiers to haptic kinds", () => {
    expect(hapticKindForAnswer("wrong", 0)).toBe("wrong");
    expect(hapticKindForAnswer("right", 1)).toBe("right");
    expect(hapticKindForAnswer("right", 2)).toBe("right");
    expect(hapticKindForAnswer("right", 3)).toBe("combo");
    expect(hapticKindForAnswer("right", 12)).toBe("combo");
    expect(hapticKindForAnswer("skipped", 5)).toBeNull();
  });
});
