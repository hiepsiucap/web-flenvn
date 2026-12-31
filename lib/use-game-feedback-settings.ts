"use client";

import { useCallback, useEffect, useState } from "react";

import { isHapticsMuted, setHapticsMuted } from "@/lib/game-haptics";

export const SOUND_MUTED_KEY = "flenvn:game:sound-muted";

export function isSoundMuted(): boolean {
  try {
    return typeof localStorage !== "undefined" && localStorage.getItem(SOUND_MUTED_KEY) === "1";
  } catch {
    return false;
  }
}

export function setSoundMuted(muted: boolean): void {
  try {
    if (typeof localStorage === "undefined") return;
    if (muted) localStorage.setItem(SOUND_MUTED_KEY, "1");
    else localStorage.removeItem(SOUND_MUTED_KEY);
  } catch {
    // ignore storage failures
  }
}

/** Sound and haptics mute flags for a future settings toggle. Defaults to unmuted on first render (SSR-safe). */
export function useGameFeedbackSettings() {
  const [soundMuted, setSound] = useState(false);
  const [hapticsMuted, setHaptics] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage after mount
    setSound(isSoundMuted());
    setHaptics(isHapticsMuted());
  }, []);

  const updateSound = useCallback((muted: boolean) => {
    setSoundMuted(muted);
    setSound(muted);
  }, []);
  const updateHaptics = useCallback((muted: boolean) => {
    setHapticsMuted(muted);
    setHaptics(muted);
  }, []);

  return { soundMuted, hapticsMuted, setSoundMuted: updateSound, setHapticsMuted: updateHaptics };
}
