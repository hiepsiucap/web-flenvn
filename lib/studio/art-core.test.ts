import { describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import * as core from "../../scripts/studio/art-core.mjs";

const BG = { r: 244, g: 245, b: 253 };

async function disc(withDot = true) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="#f4f5fd"/><circle cx="100" cy="100" r="60" fill="#e0457b"/>${withDot ? '<circle cx="100" cy="100" r="12" fill="#f4f5fd"/>' : ""}</svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}
async function raw(buf: Buffer) {
  const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}

describe("art-core", () => {
  it("removes background but keeps interior same-colour pixels", async () => {
    const { data, w, h } = await raw(await disc());
    core.removeBackground(new Uint8ClampedArray(data.buffer, data.byteOffset, data.length), w, h);
    const a = (x: number, y: number) => data[(y * w + x) * 4 + 3];
    expect(a(2, 2)).toBe(0);
    expect(a(100, 100)).toBe(255); // white-ish highlight inside the subject survives
    expect(a(100, 60)).toBe(255);
    void BG;
  });

  it("trims transparent margins and resizes icons into a square box", async () => {
    const r = await core.processImage(await disc(), { kind: "icon", size: 128 });
    expect(r.width).toBe(128);
    expect(r.height).toBe(128);
    const meta = await sharp(r.buffer).metadata();
    expect(meta.hasAlpha).toBe(true);
    const { data, w, h } = await raw(r.buffer);
    const box = core.alphaBounds(data, w, h);
    expect(box).not.toBeNull();
    expect(box!.left).toBeGreaterThan(0);
    expect(box!.left).toBeLessThan(12);
  });

  it("keeps aspect for images and caps width", async () => {
    const r = await core.processImage(await disc(), { kind: "image", maxWidth: 50 });
    expect(r.width).toBe(50);
  });

  it("upsert is idempotent and keeps existing entries", () => {
    const base = { assets: [{ id: "a", name: "A", kind: "icon", file: "a.png", tags: [] }], banners: [] };
    const e = { id: "b", name: "B", kind: "icon", file: "b.png", tags: ["x"] };
    const once = core.upsertAsset(base, e);
    const twice = core.upsertAsset(once, { ...e, name: "B2" });
    expect(twice.assets).toHaveLength(2);
    expect(twice.assets[0].id).toBe("a");
    expect(twice.assets[1].name).toBe("B2");
  });

  it("atomic write leaves no temp files", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "art-"));
    core.writeFileAtomic(path.join(dir, "i.json"), "{}");
    expect(fs.readdirSync(dir)).toEqual(["i.json"]);
  });

  it("rejects non-PNG and oversized input", () => {
    expect(() => core.validateInput(Buffer.from("hello world!"), "x")).toThrow(/not a PNG/);
    expect(() => core.validateInput(Buffer.alloc(21 * 1024 * 1024), "x")).toThrow(/20 MB/);
  });
});

describe("art-core chroma key", () => {
  it("removes enclosed pockets of a green key colour but not of a pale background", async () => {
    const ring = (bg: string) =>
      sharp(
        Buffer.from(
          `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="${bg}"/><circle cx="100" cy="100" r="70" fill="#e0457b"/><circle cx="100" cy="100" r="25" fill="${bg}"/></svg>`,
        ),
      )
        .png()
        .toBuffer();
    const alphaAtCentre = async (bg: string) => {
      const { data, w, h } = await raw(await ring(bg));
      const px = new Uint8ClampedArray(data.buffer, data.byteOffset, data.length);
      core.removeBackground(px, w, h);
      return px[((h / 2) * w + w / 2) * 4 + 3];
    };
    expect(await alphaAtCentre("#00ff00")).toBe(0); // hole in the ring is transparent
    expect(await alphaAtCentre("#f4f5fd")).toBe(255); // interior pale pixels are kept
  });
});
