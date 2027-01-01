import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ComboBadge, ConfettiBurst, CorrectBurst, MascotReaction, RewardBanner, StarBurst, StreakFlame, XpBar, XpFloat } from "./game-fx";

const img = { src: "/mascot.png", width: 120, height: 120 };
const html = (el: ReactElement) => renderToStaticMarkup(el);
const count = (s: string, needle: string) => s.split(needle).length - 1;
/** Components are plain functions, so the root element's key shows what triggers a remount. */
const keyOf = (el: ReactElement) => (el as unknown as { key: string | null }).key;

describe("ComboBadge", () => {
  it("is hidden below 2", () => {
    expect(html(<ComboBadge combo={0} />)).toBe("");
    expect(html(<ComboBadge combo={1} />)).toBe("");
  });
  it("shows tier labels at 2, 3, 5 and 10", () => {
    expect(html(<ComboBadge combo={2} />)).not.toMatch(/Nice|On fire|Unstoppable/);
    expect(html(<ComboBadge combo={3} />)).toContain("Nice!");
    expect(html(<ComboBadge combo={5} />)).toContain("On fire!");
    expect(html(<ComboBadge combo={10} />)).toContain("Unstoppable!");
  });
  it("announces itself as a status", () => {
    expect(html(<ComboBadge combo={4} />)).toContain('role="status"');
    expect(html(<ComboBadge combo={4} />)).toContain("x4");
  });
});

describe("StarBurst", () => {
  it("labels the result and fills the earned stars", () => {
    const out = html(<StarBurst earned={2} />);
    expect(out).toContain('aria-label="2 of 3 stars"');
    expect(count(out, "gfx-star")).toBe(2);
    expect(count(out, "opacity-40")).toBe(1);
  });
  it("supports a custom total", () => {
    const out = html(<StarBurst earned={0} total={5} />);
    expect(out).toContain("0 of 5 stars");
    expect(count(out, "<svg")).toBe(5);
    expect(count(out, "gfx-star")).toBe(0);
  });
});

describe("XpBar", () => {
  const vars = (from: number, to: number) => {
    const out = html(<XpBar from={from} to={to} fxKey={1} />);
    return { from: out.match(/--from:([^;"]+)/)?.[1], to: out.match(/--to:([^;"]+)/)?.[1] };
  };
  it("clamps from/to to 0..1", () => {
    expect(vars(-0.5, 2)).toEqual({ from: "0", to: "1" });
    expect(vars(0.25, 0.75)).toEqual({ from: "0.25", to: "0.75" });
  });
  it("remounts the fill on fxKey change", () => {
    const fill = (k: number) => (XpBar({ from: 0, to: 1, fxKey: k }).props.children as ReactElement);
    expect(keyOf(fill(1))).not.toBe(keyOf(fill(2)));
  });
});

describe("MascotReaction", () => {
  it.each([
    ["idle", "gfx-mascot-idle"],
    ["cheer", "gfx-mascot-cheer"],
    ["oops", "gfx-mascot-oops"],
  ] as const)("applies the %s class", (mood, cls) => {
    const out = html(<MascotReaction src={img} mood={mood} />);
    expect(out).toContain(cls);
    expect(out).toContain('alt=""');
  });
  it("defaults to idle and remounts when fxKey changes", () => {
    expect(html(<MascotReaction src={img} />)).toContain("gfx-mascot-idle");
    expect(keyOf(MascotReaction({ src: img, mood: "cheer", fxKey: 1 }))).not.toBe(
      keyOf(MascotReaction({ src: img, mood: "cheer", fxKey: 2 })),
    );
  });
});

describe("ConfettiBurst", () => {
  it("renders `count` pieces, decorative and click-through", () => {
    const out = html(<ConfettiBurst fxKey={1} count={12} />);
    expect(count(out, 'class="gfx-confetti')).toBe(12);
    expect(out).toContain("aria-hidden");
    expect(out).toContain("pointer-events-none");
  });
  it("defaults to 28 pieces and remounts on fxKey", () => {
    expect(count(html(<ConfettiBurst fxKey={1} />), "gfx-confetti")).toBe(28);
    expect(keyOf(ConfettiBurst({ fxKey: 1 }))).not.toBe(keyOf(ConfettiBurst({ fxKey: 2 })));
  });
});

describe("CorrectBurst / XpFloat", () => {
  it("are aria-hidden and ignore pointer events", () => {
    for (const out of [html(<CorrectBurst fxKey={1} />), html(<XpFloat amount={10} fxKey={1} />)]) {
      expect(out).toContain("aria-hidden");
      expect(out).toContain("pointer-events-none");
    }
    expect(html(<XpFloat amount={10} fxKey={1} />)).toContain("+10 XP");
    expect(count(html(<CorrectBurst fxKey={1} />), "gfx-ray")).toBe(10);
  });
  it("remount on fxKey change", () => {
    expect(keyOf(CorrectBurst({ fxKey: 1 }))).not.toBe(keyOf(CorrectBurst({ fxKey: 2 })));
    expect(keyOf(XpFloat({ amount: 1, fxKey: 1 }))).not.toBe(keyOf(XpFloat({ amount: 1, fxKey: 2 })));
  });
});

describe("RewardBanner / StreakFlame", () => {
  it("banner is a status with title and subtitle", () => {
    const out = html(<RewardBanner title="Level up!" subtitle="Level 4" />);
    expect(out).toContain('role="status"');
    expect(out).toContain("Level up!");
    expect(out).toContain("Level 4");
  });
  it("flame is decorative and only animates when lit", () => {
    expect(html(<StreakFlame />)).toContain("aria-hidden");
    expect(html(<StreakFlame lit={false} />)).not.toContain("gfx-flame");
  });
});

describe("game-fx.css", () => {
  const css = readFileSync(join(__dirname, "game-fx.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const mediaStart = css.indexOf("@media (prefers-reduced-motion: reduce)");
  const outside = css.slice(0, mediaStart);
  const inside = css.slice(mediaStart);

  const animatedSelectors = [...outside.matchAll(/([^{}]+)\{([^{}]*animation:[^{}]*)\}/g)]
    .filter((m) => !m[1].trim().startsWith("@"))
    .flatMap((m) => m[1].split(",").map((s) => s.trim()));

  it("finds the animation classes", () => {
    expect(animatedSelectors.length).toBeGreaterThan(10);
  });
  it("disables or hides every animation class under prefers-reduced-motion", () => {
    const rules = [...inside.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
      selectors: m[1].split(",").map((s) => s.trim()),
      body: m[2],
    }));
    for (const sel of animatedSelectors) {
      const ok = rules.some((r) => r.selectors.includes(sel) && /animation:\s*none|display:\s*none/.test(r.body));
      expect(ok, `${sel} is not disabled for reduced motion`).toBe(true);
    }
  });
  it("leaves end states sensible when animation is off", () => {
    expect(inside).toMatch(/\.gfx-bar[^{]*\{[^}]*transform:\s*scaleX\(var\(--to/);
    expect(inside).toMatch(/\.gfx-xp[^{]*\{[^}]*(display:\s*none|opacity:\s*0)/);
  });
  it("animates only transform and opacity", () => {
    const frames = [...css.matchAll(/@keyframes[^{]+\{([\s\S]*?\n\})/g)].map((m) => m[1]);
    const props = new Set(frames.flatMap((f) => [...f.matchAll(/([a-z-]+)\s*:/g)].map((m) => m[1])));
    expect([...props].sort()).toEqual(["opacity", "transform"]);
  });
});
