import { describe, expect, it } from "vitest";

import { normalizeLibrary, parseUpload, slugify } from "./library";

const b64 = (s: string) => Buffer.from(s).toString("base64");

describe("studio library", () => {
  it("slugifies", () => {
    expect(slugify("  Gold Coin!! ")).toBe("gold-coin");
    expect(slugify("???")).toBe("asset");
  });
  it("accepts png and rejects other types", () => {
    expect(parseUpload(`data:image/png;base64,${b64("x")}`)).toMatchObject({ ext: "png" });
    expect(parseUpload(`data:text/html;base64,${b64("x")}`)).toMatch(/Only PNG/);
    expect(parseUpload("nope")).toMatch(/base64/);
  });
  it("rejects scripted svg", () => {
    expect(parseUpload(`data:image/svg+xml;base64,${b64("<svg><script>1</script></svg>")}`)).toMatch(/scripts/);
    expect(parseUpload(`data:image/svg+xml;base64,${b64('<svg onload="x()"/>')}`)).toMatch(/scripts/);
    expect(parseUpload(`data:image/svg+xml;base64,${b64("<svg/>")}`)).toMatchObject({ ext: "svg" });
  });
  it("rejects oversize", () => {
    const big = Buffer.alloc(2 * 1024 * 1024 + 1).toString("base64");
    expect(parseUpload(`data:image/png;base64,${big}`)).toMatch(/2 MB/);
  });
  it("normalizes junk", () => {
    expect(normalizeLibrary(null)).toEqual({ assets: [], banners: [] });
    expect(normalizeLibrary({ assets: [{ id: 1 }, { id: "a", file: "a.png", kind: "icon" }], banners: "x" }).assets).toHaveLength(1);
  });
});
