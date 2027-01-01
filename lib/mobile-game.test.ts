import { describe, expect, it } from "vitest";
import {
  isAutoplayBlocked,
  isMicBlocked,
  isPlayInterrupted,
  micStatusLabel,
  playbackFailureMessage,
} from "./mobile-game";

describe("mobile-game", () => {
  it("detects autoplay blocking", () => {
    expect(isAutoplayBlocked({ name: "NotAllowedError" })).toBe(true);
    expect(isAutoplayBlocked(new Error("x"))).toBe(false);
    expect(isAutoplayBlocked(null)).toBe(false);
    expect(playbackFailureMessage({ name: "NotAllowedError" })).toMatch(/Tap play/);
    expect(playbackFailureMessage(new Error("x"))).toMatch(/couldn’t play/);
  });
  it("detects interrupted play", () => {
    expect(isPlayInterrupted({ name: "AbortError" })).toBe(true);
    expect(isPlayInterrupted({ name: "NotAllowedError" })).toBe(false);
  });
  it("classifies blocked mic errors", () => {
    expect(isMicBlocked("not-allowed")).toBe(true);
    expect(isMicBlocked("service-not-allowed")).toBe(true);
    expect(isMicBlocked("no-speech")).toBe(false);
  });
  it("labels mic status", () => {
    expect(micStatusLabel("idle", false)).toBe("Tap to speak");
    expect(micStatusLabel("idle", true)).toBe("Tap to try again");
    expect(micStatusLabel("listening", false)).toMatch(/tap to finish/);
  });
});
