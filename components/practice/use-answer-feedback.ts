"use client";

import { useCallback, useReducer } from "react";

export type AnswerOutcome = "right" | "wrong";

export type AnswerFeedbackState = {
  combo: number;
  lastResult: AnswerOutcome | null;
  /** Increases on every recorded answer; use as an animation key. */
  key: number;
  /** XP gained by the last answer (0 when wrong). */
  xp: number;
};

export const initialAnswerFeedback: AnswerFeedbackState = {
  combo: 0,
  lastResult: null,
  key: 0,
  xp: 0,
};

export type AnswerFeedbackAction =
  | { type: "answer"; outcome: AnswerOutcome; xp?: number }
  | { type: "reset" };

export function answerFeedbackReducer(
  state: AnswerFeedbackState,
  action: AnswerFeedbackAction,
): AnswerFeedbackState {
  if (action.type === "reset") return initialAnswerFeedback;

  const right = action.outcome === "right";
  return {
    combo: right ? state.combo + 1 : 0,
    lastResult: action.outcome,
    key: state.key + 1,
    xp: right ? Math.max(0, Math.round(action.xp ?? 0)) : 0,
  };
}

export function useAnswerFeedback() {
  const [state, dispatch] = useReducer(answerFeedbackReducer, initialAnswerFeedback);
  const record = useCallback(
    (outcome: AnswerOutcome, xp?: number) => dispatch({ type: "answer", outcome, xp }),
    [],
  );
  const reset = useCallback(() => dispatch({ type: "reset" }), []);
  return { ...state, record, reset };
}

/** Shape returned by useAnswerFeedback; lets a parent share its combo with a child game. */
export type AnswerFeedbackApi = ReturnType<typeof useAnswerFeedback>;
