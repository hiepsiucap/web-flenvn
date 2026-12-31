// Core helpers for importing AI-generated raster art into the studio library.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const sharp = require("sharp");

export const MAX_BYTES = 20 * 1024 * 1024;
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

export function slugify(input) {
  const s = String(input).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
  return s || "asset";
}

export function isPng(buf) {
  return buf.length >= 8 && PNG_MAGIC.every((b, i) => buf[i] === b);
}

/** Throws a readable Error when the file is not an acceptable input. */
export function validateInput(buf, label = "file") {
  if (buf.length > MAX_BYTES) throw new Error(`${label}: larger than 20 MB`);
  if (!isPng(buf)) throw new Error(`${label}: not a PNG`);
}

const dist = (d, i, c) => Math.max(Math.abs(d[i] - c[0]), Math.abs(d[i + 1] - c[1]), Math.abs(d[i + 2] - c[2]));

/**
 * Detect a flat background colour from border pixels (corners + edges).
 * Returns [r,g,b] or null when the border is not near-uniform.
 */
export function detectBackground(data, w, h, uniformTol = 18) {
  const med = (arr) => [...arr].sort((a, b) => a - b)[arr.length >> 1];
  const rs = [], gs = [], bs = [];
  const take = (x, y) => {
    const i = (y * w + x) * 4;
    if (data[i + 3] < 250) return;
    rs.push(data[i]); gs.push(data[i + 1]); bs.push(data[i + 2]);
  };
  const stepX = Math.max(1, w >> 6), stepY = Math.max(1, h >> 6);
  for (let x = 0; x < w; x += stepX) { take(x, 0); take(x, h - 1); }
  for (let y = 0; y < h; y += stepY) { take(0, y); take(w - 1, y); }
  if (rs.length < 8) return null;
  const bg = [med(rs), med(gs), med(bs)];
  let ok = 0;
  const n = rs.length;
  for (let k = 0; k < n; k++) if (Math.max(Math.abs(rs[k] - bg[0]), Math.abs(gs[k] - bg[1]), Math.abs(bs[k] - bg[2])) <= uniformTol) ok++;
  return ok / n >= 0.9 ? bg : null;
}

/**
 * Remove a flat background by flood-filling from the borders (4-connected).
 * Only pixels connected to the border are removed, so same-coloured interior
 * pixels (e.g. a white highlight) survive. Kept pixels bordering the removed
 * area get a soft alpha ramp and have the background colour un-mixed.
 * Mutates `data` (RGBA). Returns { data, removed, bg }.
 */
export function removeBackground(data, w, h, { tolerance = 26, soft = 70, bg } = {}) {
  bg = bg ?? detectBackground(data, w, h);
  if (!bg) return { data, removed: 0, bg: null };
  const gone = new Uint8Array(w * h);
  const stack = [];
  const push = (x, y) => {
    const p = y * w + x;
    if (gone[p]) return;
    if (data[p * 4 + 3] === 0 || dist(data, p * 4, bg) <= tolerance) { gone[p] = 1; stack.push(p); }
  };
  for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
  for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
  while (stack.length) {
    const p = stack.pop();
    const x = p % w, y = (p / w) | 0;
    if (x > 0) push(x - 1, y);
    if (x < w - 1) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y < h - 1) push(x, y + 1);
  }
  // Chroma key (saturated background such as pure green): the key colour never occurs in the art, so also
  // remove enclosed pockets (handle loops, gaps between limbs) that the border flood fill cannot reach.
  // For ordinary near-white backgrounds this is skipped so interior highlights survive.
  if (Math.max(...bg) - Math.min(...bg) >= 150) {
    for (let p = 0; p < w * h; p++) if (!gone[p] && dist(data, p * 4, bg) <= tolerance) gone[p] = 1;
  }
  // Soft edge: kept pixels touching the removed area; two passes (2px deep).
  for (let pass = 0; pass < 2; pass++) {
    const ring = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = y * w + x;
      if (gone[p]) continue;
      if ((x > 0 && gone[p - 1] === 1) || (x < w - 1 && gone[p + 1] === 1) || (y > 0 && gone[p - w] === 1) || (y < h - 1 && gone[p + w] === 1)) ring.push(p);
    }
    for (const p of ring) {
      const i = p * 4;
      const d = dist(data, i, bg);
      gone[p] = 2; // processed, never re-processed
      if (d >= soft) continue; // clearly foreground
      const a = Math.max(0, Math.min(1, (d - tolerance * 0.5) / (soft - tolerance * 0.5)));
      if (a <= 0.02) { gone[p] = 1; continue; }
      for (let c = 0; c < 3; c++) data[i + c] = Math.max(0, Math.min(255, Math.round((data[i + c] - bg[c] * (1 - a)) / a)));
      data[i + 3] = Math.round(data[i + 3] * a);
    }
  }
  let removed = 0;
  for (let p = 0; p < w * h; p++) if (gone[p] === 1) { data[p * 4 + 3] = 0; removed++; }
  return { data, removed, bg };
}

/** Bounding box of pixels with alpha > threshold, or null when empty. */
export function alphaBounds(data, w, h, threshold = 8) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (data[(y * w + x) * 4 + 3] > threshold) {
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  return x1 < 0 ? null : { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
}

/** Full pipeline on a PNG buffer -> { buffer, width, height, bg, removed }. */
export async function processImage(input, { kind = "icon", size = 512, maxWidth = 1536, padding = 0.04 } = {}) {
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const px = new Uint8ClampedArray(data.buffer, data.byteOffset, data.length);
  const res = removeBackground(px, w, h);
  const box = alphaBounds(px, w, h);
  if (!box) throw new Error("image is empty after background removal");
  const pad = Math.max(2, Math.round(Math.max(box.width, box.height) * padding));
  let img = sharp(Buffer.from(px.buffer, px.byteOffset, px.length), { raw: { width: w, height: h, channels: 4 } })
    .extract(box)
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png();
  // sharp applies resize before extend inside one pipeline, so materialise the padded crop first.
  img = sharp(await img.toBuffer());
  if (kind === "icon") img = img.resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } });
  else img = img.resize({ width: maxWidth, withoutEnlargement: true });
  const out = await img.png({ compressionLevel: 9, effort: 10, adaptiveFiltering: true }).toBuffer({ resolveWithObject: true });
  return { buffer: out.data, width: out.info.width, height: out.info.height, bg: res.bg, removed: res.removed };
}

/** Pure upsert: replaces same id in place, appends otherwise. Never duplicates. */
export function upsertAsset(index, entry) {
  const assets = Array.isArray(index?.assets) ? [...index.assets] : [];
  const at = assets.findIndex((a) => a.id === entry.id);
  if (at >= 0) assets[at] = { ...assets[at], ...entry };
  else assets.push(entry);
  return { ...(index ?? {}), assets, banners: index?.banners ?? [] };
}

export function readIndex(file) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { if (e.code === "ENOENT") return { assets: [], banners: [] }; throw e; }
}

/** Atomic write: temp file in same dir, then rename. */
export function writeFileAtomic(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, content);
  fs.renameSync(tmp, file);
}

export function titleFromSlug(slug) {
  return slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
}
