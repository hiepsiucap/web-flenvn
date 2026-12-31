import { describe, expect, it } from "vitest";

import { balancedWrap, defaultSpec, escapeXml, renderBannerSvg, SIZES, THEMES, wrapText, type BannerSpec } from "./banner";
import { ICONS_3D } from "./icons3d";

describe("banner", () => {
  it("escapes xml", () => {
    expect(escapeXml(`<a href="x">&'`)).toBe("&lt;a href=&quot;x&quot;&gt;&amp;&#39;");
  });

  it("wraps and truncates", () => {
    expect(wrapText("one two three four", 7)).toEqual(["one two", "three", "four"]);
    const lines = wrapText("aa bb cc dd ee ff", 2, 2);
    expect(lines).toHaveLength(2);
    expect(lines[1].endsWith("…")).toBe(true);
  });

  it("renders every template at every size with the right canvas", () => {
    for (const template of ["hero", "center", "alert", "levelup", "scene"] as const) {
      for (const size of Object.keys(SIZES) as (keyof typeof SIZES)[]) {
        const svg = renderBannerSvg({ ...defaultSpec(template), size });
        expect(svg).toContain(`width="${SIZES[size].w}" height="${SIZES[size].h}"`);
        expect(svg).toContain("<text");
      }
    }
  });

  it("never lets user text inject markup", () => {
    const spec: BannerSpec = { ...defaultSpec(), headline: `</text><script>alert(1)</script>`, cta: `"><x>` };
    const svg = renderBannerSvg(spec);
    expect(svg).not.toContain("<script");
    expect(svg).not.toContain("<x>");
  });

  it("uses an image href for library assets and ignores unknown ids", () => {
    const spec = { ...defaultSpec(), icon: "asset:logo", accents: ["nope"] };
    const svg = renderBannerSvg(spec, { "asset:logo": { href: "data:image/png;base64,AAAA" } });
    expect(svg).toContain(`<image href="data:image/png;base64,AAAA"`);
    expect(renderBannerSvg({ ...spec, icon: "missing" })).not.toContain("<image");
  });

  it("namespaces gradient ids so icons do not collide", () => {
    const svg = renderBannerSvg({ ...defaultSpec(), icon: "coin", accents: ["coin", "gem"] });
    const ids = [...svg.matchAll(/ id="(u\d+-[^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("ships six distinct 3D icons", () => {
    expect(new Set(ICONS_3D.map((i) => i.id)).size).toBe(6);
  });
});

function luminance(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("banner quality", () => {
  it("keeps every theme text pair at WCAG AA (4.5:1)", () => {
    for (const [name, t] of Object.entries(THEMES)) {
      for (const [fg, bg] of [[t.text, t.bg], [t.sub, t.bg], [t.btnText, t.btn], [t.pillText, t.pill]]) {
        expect(contrast(fg, bg), `${name} ${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("keeps all text inside the canvas for every template x size", () => {
    const icons = { "asset:penguin-game": { href: "data:image/png;base64,AAAA", aspect: 240 / 125 }, "asset:scene-trophy": { href: "data:image/png;base64,AAAA", aspect: 1.5 } };
    for (const template of ["hero", "center", "alert", "levelup", "scene"] as const) {
      for (const size of Object.keys(SIZES) as (keyof typeof SIZES)[]) {
        const { w, h } = SIZES[size];
        const svg = renderBannerSvg({ ...defaultSpec(template), size, badge: "Level 4 · 1,000 XP" }, icons);
        const ys = [...svg.matchAll(/<text [^>]*y="(\d+)"/g)].map((m) => Number(m[1]));
        expect(ys.length).toBeGreaterThan(2);
        for (const y of ys) {
          expect(y, `${template} ${size}`).toBeGreaterThan(h * 0.04);
          expect(y, `${template} ${size}`).toBeLessThan(h - h * 0.04);
        }
        for (const m of svg.matchAll(/<(?:rect|image)[^>]*? x="(-?[\d.]+)"[^>]*? width="(\d+)"/g)) {
          expect(Number(m[1])).toBeGreaterThanOrEqual(0);
          expect(Number(m[1]) + Number(m[2])).toBeLessThanOrEqual(w);
        }
      }
    }
  });

  it("sizes raster assets by aspect and enlarges them on hero", () => {
    const icons = { [defaultSpec("hero").icon]: { href: "data:image/png;base64,AAAA", aspect: 2 } };
    const svg = renderBannerSvg({ ...defaultSpec("hero"), size: "square" }, icons);
    const m = svg.match(/<image [^>]*width="(\d+)" height="(\d+)"/)!;
    expect(Number(m[1]) / Number(m[2])).toBeCloseTo(2, 1);
    expect(Number(m[1])).toBeGreaterThan(1080 * 0.4);
  });

  it("has no default accents and shows a badge only on levelup", () => {
    for (const template of ["hero", "center", "alert", "levelup", "scene"] as const) expect(defaultSpec(template).accents).toEqual([]);
    expect(renderBannerSvg(defaultSpec("levelup"))).toContain("Level 4 · 1,000 XP");
    expect(renderBannerSvg(defaultSpec("hero"))).not.toContain("Level 4");
  });

  it("keeps art at least 4% inside the canvas for every template x size", () => {
    for (const aspect of [1, 1.5]) {
      for (const template of ["hero", "center", "alert", "levelup", "scene"] as const) {
        for (const size of Object.keys(SIZES) as (keyof typeof SIZES)[]) {
          const { w, h } = SIZES[size];
          const spec = defaultSpec(template);
          const svg = renderBannerSvg({ ...spec, size }, { [spec.icon]: { href: "data:image/png;base64,AAAA", aspect } });
          const m = svg.match(/<image [^>]*width="(\d+)" height="(\d+)"[^>]*translate\((-?[\d.]+) (-?[\d.]+)\)/)!;
          const [iw, ih, x, y] = m.slice(1).map(Number);
          const label = `${template} ${size} aspect ${aspect}`;
          expect(x, label).toBeGreaterThanOrEqual(w * 0.04 - 1);
          expect(y, label).toBeGreaterThanOrEqual(h * 0.04 - 1);
          expect(x + iw, label).toBeLessThanOrEqual(w * 0.96 + 1);
          expect(y + ih, label).toBeLessThanOrEqual(h * 0.96 + 1);
        }
      }
    }
  });

  it("never ends a multi-line headline on a single word", () => {
    for (const template of ["hero", "center", "alert", "levelup", "scene"] as const) {
      for (const size of Object.keys(SIZES) as (keyof typeof SIZES)[]) {
        const svg = renderBannerSvg({ ...defaultSpec(template), size });
        const heads = [...svg.matchAll(/<text [^>]*font-weight="800"[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]).slice(0, -1); // last 800 text is the CTA
        if (heads.length > 1) expect(heads.at(-1)!.split(" ").length, `${template} ${size}`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("renders the level-up badge as plain text, leaving the CTA as the only pill", () => {
    const svg = renderBannerSvg(defaultSpec("levelup"));
    expect(svg.match(/<rect /g)).toHaveLength(2); // background + CTA
    expect(defaultSpec("levelup").theme).toBe("brand");
  });

  it("keeps default themes on brand backgrounds", () => {
    const ok = new Set(["#2131dc", "#f4f5fd", "#1823a8"]);
    for (const tpl of ["hero", "center", "alert", "levelup", "scene"] as const) expect(ok.has(THEMES[defaultSpec(tpl).theme].bg), tpl).toBe(true);
  });

  it("scene template drops subline and badge", () => {
    const svg = renderBannerSvg({ ...defaultSpec("scene"), badge: "BADGEX" }, { "asset:scene-trophy": { href: "data:image/png;base64,AAAA", aspect: 1.5 } });
    expect(svg).not.toContain("BADGEX");
    expect(svg).not.toContain("Two minutes");
    expect(svg).toContain("<image");
  });

  it("does not leave an orphan last word", () => {
    const lines = balancedWrap("Learn the words you save", 14, 3);
    expect(lines.at(-1)!.split(" ").length).toBeGreaterThan(1);
  });
});

describe("badge scoping", () => {
  it("renders the badge only on the level-up template", () => {
    const withBadge = { ...defaultSpec("hero"), badge: "Level 4 · 1,000 XP" };
    expect(renderBannerSvg(withBadge)).not.toContain("Level 4");
    expect(renderBannerSvg({ ...withBadge, template: "levelup" })).toContain("Level 4");
  });
});
