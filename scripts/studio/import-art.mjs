#!/usr/bin/env node
// Usage: node scripts/studio/import-art.mjs --dir <folder> [--kind icon|image|material] [--size 512]
//        [--max-width 1536] [--dry-run] [--out <dir>] [--index <path>]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { processImage, validateInput, slugify, titleFromSlug, readIndex, upsertAsset, writeFileAtomic } from "./art-core.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
const opt = { kind: "icon", size: 512, "max-width": 1536 };
for (let i = 0; i < args.length; i++) {
  if (!args[i].startsWith("--")) continue;
  const k = args[i].slice(2);
  opt[k] = k === "dry-run" ? true : args[++i];
}
if (!opt.dir || !["icon", "image", "material"].includes(opt.kind)) {
  console.error("Usage: node scripts/studio/import-art.mjs --dir <folder> [--kind icon|image|material] [--size 512] [--max-width 1536] [--dry-run] [--out <dir>] [--index <path>]");
  process.exit(2);
}
const size = Number(opt.size), maxWidth = Number(opt["max-width"]);
const outDir = path.resolve(opt.out ?? path.join(root, "public/studio/assets"));
const indexFile = path.resolve(opt.index ?? path.join(root, "public/studio/index.json"));
if (!fs.existsSync(opt.dir) || !fs.statSync(opt.dir).isDirectory()) { console.error(`Not a directory: ${opt.dir}`); process.exit(2); }

const files = fs.readdirSync(opt.dir).filter((f) => !f.startsWith(".")).sort();
let index = readIndex(indexFile);
const rows = [];
for (const f of files) {
  const src = path.join(opt.dir, f);
  try {
    const st = fs.statSync(src);
    if (!st.isFile()) continue;
    if (st.size > 20 * 1024 * 1024) throw new Error("larger than 20 MB");
    const buf = fs.readFileSync(src);
    validateInput(buf, f);
    const slug = slugify(path.parse(f).name);
    const r = await processImage(buf, { kind: opt.kind, size, maxWidth });
    const file = `${slug}.png`;
    if (!opt["dry-run"]) {
      writeFileAtomic(path.join(outDir, file), r.buffer);
      index = upsertAsset(index, { id: slug, name: titleFromSlug(slug), kind: opt.kind, file, tags: ["ai"] });
    }
    rows.push({ file: f, id: slug, size: `${r.width}x${r.height}`, bytes: r.buffer.length, bg: r.bg ? `#${r.bg.map((v) => v.toString(16).padStart(2, "0")).join("")}` : "none", status: opt["dry-run"] ? "dry-run" : "ok" });
  } catch (e) {
    rows.push({ file: f, id: "-", size: "-", bytes: 0, bg: "-", status: `skipped: ${e.message}` });
  }
}
if (!opt["dry-run"] && rows.some((r) => r.status === "ok")) writeFileAtomic(indexFile, JSON.stringify(index, null, 2) + "\n");
console.table(rows);
