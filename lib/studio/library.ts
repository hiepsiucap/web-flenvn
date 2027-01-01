import type { BannerSpec } from "./banner";

export type AssetKind = "icon" | "image" | "material";
export type StudioAsset = { id: string; name: string; kind: AssetKind; file: string; tags: string[] };
export type SavedBanner = { id: string; name: string; spec: BannerSpec };
export type StudioLibrary = { assets: StudioAsset[]; banners: SavedBanner[] };

export const EMPTY_LIBRARY: StudioLibrary = { assets: [], banners: [] };
export const MAX_ASSET_BYTES = 2 * 1024 * 1024;

const MIME_EXT: Record<string, string> = {
  "image/png": "png",
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/svg+xml": "svg",
};

export function slugify(input: string): string {
  const slug = input.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
  return slug || "asset";
}

export type ParsedUpload = { ext: string; bytes: Buffer };

/** Validate a data URL upload. Returns an error string instead of throwing. */
export function parseUpload(dataUrl: string): ParsedUpload | string {
  const match = /^data:([a-z+/]+);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) return "Upload must be a base64 data URL";
  const ext = MIME_EXT[match[1]];
  if (!ext) return "Only PNG, WEBP, JPEG or SVG files are allowed";
  const bytes = Buffer.from(match[2], "base64");
  if (bytes.length === 0) return "Empty file";
  if (bytes.length > MAX_ASSET_BYTES) return "File is larger than 2 MB";
  if (ext === "svg") {
    const text = bytes.toString("utf8");
    if (/<script|<foreignObject|\son\w+\s*=|javascript:/i.test(text)) return "SVG contains scripts or event handlers";
  }
  return { ext, bytes };
}

export function isAssetKind(value: unknown): value is AssetKind {
  return value === "icon" || value === "image" || value === "material";
}

export function normalizeLibrary(raw: unknown): StudioLibrary {
  if (!raw || typeof raw !== "object") return { assets: [], banners: [] };
  const data = raw as Partial<StudioLibrary>;
  return {
    assets: Array.isArray(data.assets)
      ? data.assets.filter((a): a is StudioAsset => !!a && typeof a.id === "string" && typeof a.file === "string" && isAssetKind(a.kind))
      : [],
    banners: Array.isArray(data.banners) ? data.banners.filter((b): b is SavedBanner => !!b && typeof b.id === "string" && !!b.spec) : [],
  };
}
