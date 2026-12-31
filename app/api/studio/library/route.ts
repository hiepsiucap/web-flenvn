import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

import {
  isAssetKind,
  normalizeLibrary,
  parseUpload,
  slugify,
  type StudioLibrary,
} from "@/lib/studio/library";

// The library is plain files in the repo (public/studio). Writing is a dev-only
// action: in production the studio is read-only.
const ROOT = path.join(process.cwd(), "public", "studio");
const ASSETS = path.join(ROOT, "assets");
const INDEX = path.join(ROOT, "index.json");

function readOnly() {
  return process.env.NODE_ENV === "production";
}

async function load(): Promise<StudioLibrary> {
  try {
    return normalizeLibrary(JSON.parse(await readFile(INDEX, "utf8")));
  } catch {
    return { assets: [], banners: [] };
  }
}

async function save(library: StudioLibrary) {
  await mkdir(ROOT, { recursive: true });
  const tmp = `${INDEX}.tmp`;
  await writeFile(tmp, `${JSON.stringify(library, null, 2)}\n`);
  await rename(tmp, INDEX);
}

export async function GET() {
  return Response.json({ ...(await load()), writable: !readOnly() });
}

export async function POST(request: Request) {
  if (readOnly()) return Response.json({ message: "Studio is read-only in production" }, { status: 403 });
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ message: "Invalid JSON" }, { status: 400 });

  const library = await load();

  if (body.type === "asset") {
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 60) : "";
    if (!name || !isAssetKind(body.kind) || typeof body.dataUrl !== "string") {
      return Response.json({ message: "name, kind and dataUrl are required" }, { status: 400 });
    }
    const parsed = parseUpload(body.dataUrl);
    if (typeof parsed === "string") return Response.json({ message: parsed }, { status: 400 });
    const id = `${slugify(name)}-${Date.now().toString(36)}`;
    const file = `${id}.${parsed.ext}`;
    await mkdir(ASSETS, { recursive: true });
    await writeFile(path.join(ASSETS, file), parsed.bytes);
    const tags = Array.isArray(body.tags) ? body.tags.filter((t): t is string => typeof t === "string").slice(0, 8) : [];
    const asset = { id, name, kind: body.kind, file, tags };
    library.assets.push(asset);
    await save(library);
    return Response.json(asset, { status: 201 });
  }

  if (body.type === "banner") {
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 60) : "";
    if (!name || !body.spec || typeof body.spec !== "object") {
      return Response.json({ message: "name and spec are required" }, { status: 400 });
    }
    const banner = { id: `${slugify(name)}-${Date.now().toString(36)}`, name, spec: body.spec as never };
    library.banners.push(banner);
    await save(library);
    return Response.json(banner, { status: 201 });
  }

  return Response.json({ message: "type must be asset or banner" }, { status: 400 });
}

export async function DELETE(request: Request) {
  if (readOnly()) return Response.json({ message: "Studio is read-only in production" }, { status: 403 });
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const id = searchParams.get("id") ?? "";
  const library = await load();

  if (type === "asset") {
    const asset = library.assets.find((a) => a.id === id);
    if (!asset) return Response.json({ message: "Not found" }, { status: 404 });
    library.assets = library.assets.filter((a) => a.id !== id);
    // `file` comes from our own index, but never trust it to leave the folder.
    const target = path.join(ASSETS, path.basename(asset.file));
    await unlink(target).catch(() => undefined);
    await save(library);
    return new Response(null, { status: 204 });
  }
  if (type === "banner") {
    if (!library.banners.some((b) => b.id === id)) return Response.json({ message: "Not found" }, { status: 404 });
    library.banners = library.banners.filter((b) => b.id !== id);
    await save(library);
    return new Response(null, { status: 204 });
  }
  return Response.json({ message: "type must be asset or banner" }, { status: 400 });
}
