import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("client-only", () => ({}));

const play = vi.fn(() => Promise.resolve());
class FakeAudio {
  preload = "";
  volume = 1;
  currentTime = 0;
  pause = vi.fn();
  play = play;
  load = vi.fn();
}

function storage(initial: Record<string, string>) {
  const m = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  };
}

describe("playGameSound mute", () => {
  beforeEach(() => {
    play.mockClear();
    vi.stubGlobal("Audio", FakeAudio);
  });

  it("plays when not muted", async () => {
    vi.stubGlobal("localStorage", storage({}));
    const { playGameSound } = await import("./game-audio");
    playGameSound("correct");
    expect(play).toHaveBeenCalledTimes(1);
  });

  it("does nothing when muted", async () => {
    vi.stubGlobal("localStorage", storage({ "flenvn:game:sound-muted": "1" }));
    const { playGameSound } = await import("./game-audio");
    playGameSound("correct");
    playGameSound("type");
    expect(play).not.toHaveBeenCalled();
  });
});
