/** Pure helpers for touch/mobile behaviour of practice games. */

export const TOUCH_CONTROL = "touch-manipulation select-none [-webkit-touch-callout:none]";

/** Browsers reject play() with NotAllowedError until a user gesture happened. */
export function isAutoplayBlocked(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { name?: string }).name === "NotAllowedError"
  );
}

/** play() rejects with AbortError when a newer load/pause interrupts it; not a failure. */
export function isPlayInterrupted(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { name?: string }).name === "AbortError"
  );
}

export function playbackFailureMessage(error: unknown): string {
  return isAutoplayBlocked(error)
    ? "Tap play to start the audio."
    : "Audio couldn’t play. Please try again.";
}

const BLOCKED_MIC = new Set(["not-allowed", "service-not-allowed"]);

/** True when retrying will not help until the user changes browser/OS settings. */
export function isMicBlocked(error: string): boolean {
  return BLOCKED_MIC.has(error);
}

export function micStatusLabel(
  status: "idle" | "starting" | "listening" | "processing",
  hasScore: boolean,
): string {
  switch (status) {
    case "starting":
      return "Allow microphone access…";
    case "listening":
      return "Listening… tap to finish";
    case "processing":
      return "Checking your words…";
    default:
      return hasScore ? "Tap to try again" : "Tap to speak";
  }
}
