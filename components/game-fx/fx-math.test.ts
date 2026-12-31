import { describe, expect, it } from "vitest";

import { comboTier, confettiPieces, rayAngles } from "./fx-math";

describe("fx-math", () => {
  it("spreads rays evenly", () => {
    expect(rayAngles(4)).toEqual([0, 90, 180, 270]);
  });
  it("is deterministic", () => {
    expect(confettiPieces(12)).toEqual(confettiPieces(12));
    expect(confettiPieces(12)).toHaveLength(12);
  });
  it("tiers combos", () => {
    expect([0, 2, 3, 4, 5, 9, 10, 25].map(comboTier)).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
  });
});
