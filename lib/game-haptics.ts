import { comboTier } from "@/components/game-fx/fx-math";

export type HapticKind = "right" | "wrong" | "combo" | "finish";

export const HAPTICS_MUTED_KEY = "flenvn:game:haptics-muted";

const FIXED_PATTERNS: Record<Exclude<HapticKind, "combo">, number[]> = {
  right: [12],
  wrong: [30, 40, 30],
  finish: [40, 60, 40, 60, 90],
};

/** Combo pulses grow with tier: tier 1 = 2 pulses, tier 2 = 3, tier 3 = 4. */
export function comboPattern(combo: number): number[] {
  const tier = comboTier(combo);
  if (tier === 0) return FIXED_PATTERNS.right;
  const pattern: number[] = [];
  for (let i = 0; i <= tier; i += 1) {
    if (i > 0) pattern.push(30);
    pattern.push(12 + tier * 6 + i * 4);
  }
  return pattern;
}

export function isHapticsMuted(): boolean {
  try {
    return typeof localStorage !== "undefined" && localStorage.getItem(HAPTICS_MUTED_KEY) === "1";
  } catch {
    return false;
  }
}

export function setHapticsMuted(muted: boolean): void {
  try {
    if (typeof localStorage === "undefined") return;
    if (muted) localStorage.setItem(HAPTICS_MUTED_KEY, "1");
    else localStorage.removeItem(HAPTICS_MUTED_KEY);
  } catch {
    // Storage unavailable (private mode, quota): the flag just won't persist.
  }
}

function prefersReducedMotion(): boolean {
  try {
    return typeof window !== "undefined" && typeof window.matchMedia === "function"
      && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

/**
 * Fire a vibration for a game event. Returns true if a vibration was requested.
 * Safe no-op on SSR, iOS Safari, reduced motion, or when muted.
 */
export function hapticFor(kind: HapticKind, opts: { combo?: number } = {}): boolean {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return false;
  if (isHapticsMuted() || prefersReducedMotion()) return false;

  const pattern = kind === "combo" ? comboPattern(opts.combo ?? 0) : FIXED_PATTERNS[kind];
  try {
    return navigator.vibrate(pattern);
  } catch {
    return false;
  }
}
