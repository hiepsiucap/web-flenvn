import { describe, expect, it } from "vitest";

import {
  answerFeedbackReducer as reduce,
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

  it("reset returns to the initial state", () => {
    const a = reduce(init, { type: "answer", outcome: "right", xp: 10 });
    expect(reduce(a, { type: "reset" })).toEqual(init);
  });
});
