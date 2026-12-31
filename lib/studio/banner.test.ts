import { describe, expect, it } from "vitest";

import { defaultSpec, escapeXml, renderBannerSvg, SIZES, wrapText, type BannerSpec } from "./banner";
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
    for (const template of ["hero", "center", "alert", "levelup"] as const) {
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
