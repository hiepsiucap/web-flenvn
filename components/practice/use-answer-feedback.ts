"use client";

import { useCallback, useReducer, useRef } from "react";

import { comboTier } from "@/components/game-fx/fx-math";
import { hapticFor } from "@/lib/game-haptics";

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

/** Pure: which haptic an answer should trigger given the combo it produces. */
export function hapticKindForAnswer(outcome: AnswerOutcome, nextCombo: number): "right" | "wrong" | "combo" {
  if (outcome === "wrong") return "wrong";
  return comboTier(nextCombo) >= 1 ? "combo" : "right";
}

/** Fire the completion vibration. Safe no-op on SSR / unsupported devices. */
export function finishFeedback(): void {
  hapticFor("finish");
}

export function useAnswerFeedback() {
  const [state, dispatch] = useReducer(answerFeedbackReducer, initialAnswerFeedback);
  // Mirror of the reducer's combo so the haptic side effect runs here (once per call),
  // never inside the reducer, which React strict mode invokes twice.
  const comboRef = useRef(0);
  const record = useCallback((outcome: AnswerOutcome, xp?: number) => {
    comboRef.current = outcome === "right" ? comboRef.current + 1 : 0;
    hapticFor(hapticKindForAnswer(outcome, comboRef.current), { combo: comboRef.current });
    dispatch({ type: "answer", outcome, xp });
  }, []);
  const reset = useCallback(() => {
    comboRef.current = 0;
    dispatch({ type: "reset" });
  }, []);
  return { ...state, record, reset };
}

/** Shape returned by useAnswerFeedback; lets a parent share its combo with a child game. */
export type AnswerFeedbackApi = ReturnType<typeof useAnswerFeedback>;
