/** Deterministic layout helpers (no Math.random, so server and client render match). */

export function rayAngles(count: number): number[] {
  return Array.from({ length: count }, (_, i) => Math.round((360 / count) * i));
}

export type ConfettiPiece = { dx: number; dy: number; rotate: number; size: number; delay: number; tone: number };

/** Pieces fan upward then fall; pseudo-random but stable from the index. */
export function confettiPieces(count: number, spread = 140): ConfettiPiece[] {
  return Array.from({ length: count }, (_, i) => {
    const t = (i + 1) / (count + 1);
    const wobble = Math.sin((i + 1) * 12.9898) * 0.5 + 0.5;
    return {
      dx: Math.round((t - 0.5) * 2 * spread + (wobble - 0.5) * 30),
      dy: Math.round(60 + wobble * 150),
      rotate: Math.round((wobble - 0.5) * 720),
      size: 6 + Math.round(wobble * 5),
      delay: Math.round(wobble * 120),
      tone: i % 5,
    };
  });
}

/** Combo tier drives how intense the combo badge looks. */
export function comboTier(combo: number): 0 | 1 | 2 | 3 {
  if (combo >= 10) return 3;
  if (combo >= 5) return 2;
  if (combo >= 3) return 1;
  return 0;
}
