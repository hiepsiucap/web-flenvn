import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { comboPattern, hapticFor, HAPTICS_MUTED_KEY, isHapticsMuted, setHapticsMuted } from "./game-haptics";
import { isSoundMuted, setSoundMuted, SOUND_MUTED_KEY } from "./use-game-feedback-settings";

function makeStorage(failing = false) {
  const data = new Map<string, string>();
  return {
    getItem: vi.fn((k: string) => { if (failing) throw new Error("denied"); return data.get(k) ?? null; }),
    setItem: vi.fn((k: string, v: string) => { if (failing) throw new Error("denied"); data.set(k, v); }),
    removeItem: vi.fn((k: string) => { if (failing) throw new Error("denied"); data.delete(k); }),
  };
}

let vibrate: ReturnType<typeof vi.fn>;

function setup({ reduced = false, storage = makeStorage() } = {}) {
  vibrate = vi.fn(() => true);
  vi.stubGlobal("navigator", { vibrate });
  vi.stubGlobal("window", { matchMedia: vi.fn(() => ({ matches: reduced })) });
  vi.stubGlobal("localStorage", storage);
}

beforeEach(() => setup());
afterEach(() => vi.unstubAllGlobals());

describe("hapticFor", () => {
  it("vibrates a single short pulse for right", () => {
    expect(hapticFor("right")).toBe(true);
    expect(vibrate).toHaveBeenCalledWith([12]);
  });

  it("vibrates two pulses for wrong", () => {
    hapticFor("wrong");
    expect(vibrate).toHaveBeenCalledWith([30, 40, 30]);
  });

  it("uses a longer pattern for finish", () => {
    hapticFor("finish");
    const pattern = vibrate.mock.calls[0][0] as number[];
    expect(pattern.reduce((a, b) => a + b, 0)).toBeGreaterThan(200);
  });

  it("scales combo pattern with tier", () => {
    expect(comboPattern(0)).toEqual([12]);
    expect(comboPattern(3)).toHaveLength(3);
    expect(comboPattern(5)).toHaveLength(5);
    expect(comboPattern(10)).toHaveLength(7);
    hapticFor("combo", { combo: 10 });
    expect(vibrate).toHaveBeenCalledWith(comboPattern(10));
    hapticFor("combo");
    expect(vibrate).toHaveBeenLastCalledWith([12]);
  });

  it("is a no-op when navigator.vibrate is missing (iOS)", () => {
    vi.stubGlobal("navigator", {});
    expect(hapticFor("right")).toBe(false);
  });

  it("is a no-op without navigator (SSR)", () => {
    vi.stubGlobal("navigator", undefined);
    expect(hapticFor("right")).toBe(false);
  });

  it("is a no-op when reduced motion is preferred", () => {
    setup({ reduced: true });
    expect(hapticFor("right")).toBe(false);
    expect(vibrate).not.toHaveBeenCalled();
  });

  it("works without window.matchMedia", () => {
    vi.stubGlobal("window", {});
    expect(hapticFor("right")).toBe(true);
  });

  it("is a no-op when muted", () => {
    setHapticsMuted(true);
    expect(hapticFor("wrong")).toBe(false);
    setHapticsMuted(false);
    expect(hapticFor("wrong")).toBe(true);
  });

  it("swallows vibrate errors", () => {
    vibrate.mockImplementation(() => { throw new Error("blocked"); });
    expect(hapticFor("right")).toBe(false);
  });
});

describe("mute flags", () => {
  it("persists haptics mute under a namespaced key", () => {
    const storage = makeStorage();
    setup({ storage });
    expect(isHapticsMuted()).toBe(false);
    setHapticsMuted(true);
    expect(storage.setItem).toHaveBeenCalledWith(HAPTICS_MUTED_KEY, "1");
    expect(isHapticsMuted()).toBe(true);
    setHapticsMuted(false);
    expect(isHapticsMuted()).toBe(false);
  });

  it("persists sound mute under its own key", () => {
    const storage = makeStorage();
    setup({ storage });
    setSoundMuted(true);
    expect(storage.setItem).toHaveBeenCalledWith(SOUND_MUTED_KEY, "1");
    expect(isSoundMuted()).toBe(true);
    setSoundMuted(false);
    expect(isSoundMuted()).toBe(false);
  });

  it("survives storage errors", () => {
    setup({ storage: makeStorage(true) });
    expect(isHapticsMuted()).toBe(false);
    expect(() => setHapticsMuted(true)).not.toThrow();
    expect(isSoundMuted()).toBe(false);
    expect(() => setSoundMuted(true)).not.toThrow();
  });

  it("is SSR safe without localStorage", () => {
    vi.stubGlobal("localStorage", undefined);
    expect(isHapticsMuted()).toBe(false);
    expect(() => setHapticsMuted(true)).not.toThrow();
    expect(isSoundMuted()).toBe(false);
    expect(() => setSoundMuted(true)).not.toThrow();
  });
});
