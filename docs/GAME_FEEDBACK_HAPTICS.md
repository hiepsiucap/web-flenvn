# Game feedback: haptics and mute settings

Not wired into the runner yet. The wiring agent should call these helpers.

## API

`lib/game-haptics.ts`
- `hapticFor(kind, opts?)` – `kind`: `"right" | "wrong" | "combo" | "finish"`; `opts.combo` is the current streak (used for `"combo"`). Returns `true` if a vibration was requested.
- `isHapticsMuted()` / `setHapticsMuted(boolean)` – persisted in `localStorage["flenvn:game:haptics-muted"]`.

`lib/use-game-feedback-settings.ts`
- `useGameFeedbackSettings()` → `{ soundMuted, hapticsMuted, setSoundMuted, setHapticsMuted }`. No UI yet. Values hydrate after mount (default unmuted on first render).
- `isSoundMuted()` / `setSoundMuted()` – key `flenvn:game:sound-muted`. `lib/game-audio.ts` is unchanged and does **not** check this flag; the runner must skip `playGameSound` when `isSoundMuted()`.

## Patterns (ms)

| kind | pattern |
|---|---|
| right | `[12]` |
| wrong | `[30, 40, 30]` |
| combo | tier from `comboTier`: 0 → `[12]`; 1 → 2 pulses; 2 → 3 pulses (tier 2 per fx-math: combo ≥5); 3 → 4 pulses (combo ≥10), pulses get longer per tier |
| finish | `[40, 60, 40, 60, 90]` |

## No-op conditions

Missing `navigator.vibrate`, SSR, `prefers-reduced-motion: reduce`, or haptics muted. Errors from storage or `vibrate` are swallowed.

## Platform support

Android Chrome (including the installed PWA) supports `navigator.vibrate`. iOS Safari and iOS PWAs do not, so the call silently does nothing; rely on sound and visual FX there. Chrome requires a prior user gesture, which answer input satisfies.

## Runner usage

```ts
import { hapticFor } from "@/lib/game-haptics";
import { isSoundMuted } from "@/lib/use-game-feedback-settings";

// on answer
if (correct) {
  hapticFor(combo >= 3 ? "combo" : "right", { combo });
} else {
  hapticFor("wrong");
}
// on session end
hapticFor("finish");
// sound
if (!isSoundMuted()) playGameSound("correct");
```
