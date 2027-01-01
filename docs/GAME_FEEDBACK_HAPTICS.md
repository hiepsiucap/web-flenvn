# Game feedback: haptics and mute settings

Answer feedback is wired through `use-answer-feedback`; the settings toggles and the finish call are not placed in a screen yet.

## API

`lib/game-haptics.ts`
- `hapticFor(kind, opts?)` – `kind`: `"right" | "wrong" | "combo" | "finish"`; `opts.combo` is the current streak (used for `"combo"`). Returns `true` if a vibration was requested.
- `isHapticsMuted()` / `setHapticsMuted(boolean)` – persisted in `localStorage["flenvn:game:haptics-muted"]`.

`lib/use-game-feedback-settings.ts`
- `useGameFeedbackSettings()` → `{ soundMuted, hapticsMuted, setSoundMuted, setHapticsMuted }`. No UI yet. Values hydrate after mount (default unmuted on first render).
- `isSoundMuted()` / `setSoundMuted()` – key `flenvn:game:sound-muted`. `lib/game-audio.ts` checks this flag.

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

## Wiring (done in these helpers)

- `useAnswerFeedback().record(outcome, xp)` now fires `hapticFor` itself (`"wrong"`, `"right"`, or `"combo"` once the new streak reaches tier >= 1, i.e. combo >= 3). The side effect runs in the `record` callback, not in the reducer, so strict mode cannot double-vibrate. Games must not call `hapticFor` for answers again.
- `playGameSound` now returns early when `isSoundMuted()`; no caller change needed.

## For the runner owner (completion screen)

```ts
import { finishFeedback } from "@/components/practice/use-answer-feedback";
// once, when the session finishes (e.g. in the handler that sets the done state)
finishFeedback();
```

Call it from an event handler / the transition that ends the session, not from render or an effect that strict mode re-runs.

## Settings UI

`components/practice/game-feedback-toggles.tsx` exports `GameFeedbackToggles` (Sound + Vibration switches; on = enabled; Vibration hidden after mount where `navigator.vibrate` is unsupported, e.g. iOS). Not wired anywhere yet. Place it in the practice game picker or the settings page.
