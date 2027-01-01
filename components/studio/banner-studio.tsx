"use client";
/* eslint-disable @next/next/no-img-element -- local, user-uploaded library files */
import { useCallback, useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  defaultSpec,
  renderBannerSvg,
  SIZES,
  TEMPLATE_DEFAULTS,
  THEMES,
  type BannerSize,
  type BannerSpec,
  type BannerTemplate,
  type BannerTheme,
  type IconMap,
} from "@/lib/studio/banner";
import { ICONS_3D } from "@/lib/studio/icons3d";
import type { AssetKind, SavedBanner, StudioAsset } from "@/lib/studio/library";
import { cn } from "@/lib/utils";

const TEMPLATES: { id: BannerTemplate; label: string }[] = [
  { id: "hero", label: "Hero" },
  { id: "center", label: "Centered" },
  { id: "alert", label: "Streak alert" },
  { id: "levelup", label: "Level up" },
  { id: "scene", label: "Scene" },
];

function Choice<T extends string>({ value, options, onChange }: { value: T; options: { id: T; label: string }[]; onChange: (id: T) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <Button key={o.id} size="sm" variant={value === o.id ? "default" : "outline"} aria-pressed={value === o.id} onClick={() => onChange(o.id)}>
          {o.label}
        </Button>
      ))}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

function readAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function download(href: string, filename: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  a.click();
}

export function BannerStudio() {
  const [spec, setSpec] = useState<BannerSpec>(defaultSpec());
  const [assets, setAssets] = useState<StudioAsset[]>([]);
  const [banners, setBanners] = useState<SavedBanner[]>([]);
  const [writable, setWritable] = useState(false);
  const [aspects, setAspects] = useState<Record<string, number>>({});
  const [message, setMessage] = useState("");
  const [bannerName, setBannerName] = useState("");
  const [uploadName, setUploadName] = useState("");
  const [uploadKind, setUploadKind] = useState<AssetKind>("icon");

  const refresh = useCallback(async () => {
    const res = await fetch("/api/studio/library", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    setAssets(data.assets ?? []);
    setBanners(data.banners ?? []);
    setWritable(Boolean(data.writable));
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial load of the file-backed library
    void refresh();
  }, [refresh]);

  useEffect(() => {
    // Raster assets are not always square; read each one's real ratio so banners do not squash it.
    for (const a of assets) {
      const img = new Image();
      img.onload = () => {
        if (img.naturalWidth && img.naturalHeight) {
          setAspects((prev) => ({ ...prev, [a.id]: img.naturalWidth / img.naturalHeight }));
        }
      };
      img.src = `/studio/assets/${a.file}`;
    }
  }, [assets]);

  const icons: IconMap = useMemo(
    () => Object.fromEntries(assets.map((a) => [`asset:${a.id}`, { href: `/studio/assets/${a.file}`, aspect: aspects[a.id] ?? 1 }])),
    [assets, aspects],
  );
  const svg = useMemo(() => renderBannerSvg(spec, icons), [spec, icons]);

  const patch = (change: Partial<BannerSpec>) => setSpec((s) => ({ ...s, ...change }));

  function pickTemplate(template: BannerTemplate) {
    setSpec((s) => ({ ...s, template, ...TEMPLATE_DEFAULTS[template] }));
  }

  function toggleAccent(id: string) {
    setSpec((s) => {
      const has = s.accents.includes(id);
      if (has) return { ...s, accents: s.accents.filter((a) => a !== id) };
      return { ...s, accents: [...s.accents, id].slice(-3) };
    });
  }

  async function inlineIcons(): Promise<IconMap> {
    const used = [spec.icon, ...spec.accents].filter((id) => id.startsWith("asset:"));
    const out: IconMap = {};
    for (const id of used) {
      const source = icons[id];
      if (!source || !("href" in source)) continue;
      const blob = await (await fetch(source.href)).blob();
      out[id] = { href: await readAsDataUrl(blob), aspect: source.aspect };
    }
    return out;
  }

  async function exportPng() {
    setMessage("");
    try {
      const { w, h } = SIZES[spec.size];
      const markup = renderBannerSvg(spec, await inlineIcons());
      const url = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml" }));
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Could not render the banner"));
        img.src = url;
      });
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d")?.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      download(canvas.toDataURL("image/png"), `banner-${spec.template}-${spec.size}.png`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Export failed");
    }
  }

  async function exportSvg() {
    const markup = renderBannerSvg(spec, await inlineIcons());
    const url = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml" }));
    download(url, `banner-${spec.template}-${spec.size}.svg`);
    URL.revokeObjectURL(url);
  }

  async function post(body: unknown) {
    const res = await fetch("/api/studio/library", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    if (!res.ok) {
      setMessage((await res.json().catch(() => ({}))).message ?? "Request failed");
      return false;
    }
    await refresh();
    return true;
  }

  async function saveBanner() {
    if (!bannerName.trim()) return setMessage("Give the banner a name first");
    if (await post({ type: "banner", name: bannerName, spec })) {
      setBannerName("");
      setMessage("Saved to public/studio/index.json");
    }
  }

  async function upload(file: File | undefined) {
    if (!file) return;
    const name = uploadName.trim() || file.name.replace(/\.[^.]+$/, "");
    if (await post({ type: "asset", name, kind: uploadKind, dataUrl: await readAsDataUrl(file) })) {
      setUploadName("");
      setMessage(`Saved ${name} to public/studio/assets`);
    }
  }

  async function remove(type: "asset" | "banner", id: string) {
    const res = await fetch(`/api/studio/library?type=${type}&id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (!res.ok) setMessage("Could not delete");
    await refresh();
  }

  const iconButton = (id: string, label: string, preview: React.ReactNode) => (
    <div key={id} className={cn("flex flex-col items-center gap-1 rounded-xl border border-border p-2", spec.icon === id && "bg-brand-50")}>
      <button type="button" aria-label={`Use ${label} as main icon`} aria-pressed={spec.icon === id} onClick={() => patch({ icon: id })} className="size-12 cursor-pointer rounded-lg focus-visible:ring-3 focus-visible:ring-border">
        {preview}
      </button>
      <span className="max-w-16 truncate text-[11px]">{label}</span>
      <button type="button" onClick={() => toggleAccent(id)} aria-pressed={spec.accents.includes(id)} className={cn("cursor-pointer rounded-full px-2 text-[11px] font-semibold", spec.accents.includes(id) ? "bg-brand-800 text-white" : "bg-muted text-muted-foreground")}>
        {spec.accents.includes(id) ? "Accent ✓" : "Accent"}
      </button>
    </div>
  );

  return (
    <div className="mx-auto grid max-w-7xl gap-4 p-4 lg:grid-cols-[260px_1fr_300px]">
      <section aria-label="Library" className="flex flex-col gap-4">
        <Field label="3D icons">
          <div className="grid grid-cols-3 gap-2">
            {ICONS_3D.map((icon) => iconButton(icon.id, icon.name, <svg viewBox="0 0 100 100" className="size-12" dangerouslySetInnerHTML={{ __html: icon.svg.replace(/id="([^"]+)"/g, `id="lib-$1"`).replace(/url\(#([^)]+)\)/g, "url(#lib-$1)") }} />))}
          </div>
        </Field>
        <Field label={`Your assets (${assets.length})`}>
          <div className="grid grid-cols-3 gap-2">
            {assets.map((a) => (
              <div key={a.id} className="flex flex-col items-center gap-1">
                {iconButton(`asset:${a.id}`, a.name, <img src={`/studio/assets/${a.file}`} alt="" className="size-12 object-contain" />)}
                {writable ? (
                  <button type="button" onClick={() => remove("asset", a.id)} className="cursor-pointer text-[11px] text-destructive">
                    Delete
                  </button>
                ) : null}
              </div>
            ))}
          </div>
          {assets.length === 0 ? <p className="text-xs text-muted-foreground">No assets yet. Upload a PNG, WEBP, JPEG or SVG (max 2 MB).</p> : null}
        </Field>
        {writable ? (
          <Field label="Upload an asset">
            <Input placeholder="Name (optional)" value={uploadName} onChange={(e) => setUploadName(e.target.value)} />
            <Choice<AssetKind> value={uploadKind} onChange={setUploadKind} options={[{ id: "icon", label: "Icon" }, { id: "image", label: "Image" }, { id: "material", label: "Material" }]} />
            <input type="file" accept="image/png,image/webp,image/jpeg,image/svg+xml" aria-label="Choose file" onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = ""; }} className="text-xs" />
          </Field>
        ) : (
          <p className="text-xs text-muted-foreground">Read-only here. Run the dev server to add assets.</p>
        )}
      </section>

      <section aria-label="Preview" className="flex min-w-0 flex-col gap-3">
        <div className="overflow-hidden rounded-2xl border border-border bg-muted/40 p-3">
          <div className="mx-auto [&>svg]:h-auto [&>svg]:max-h-[70vh] [&>svg]:w-full" style={{ maxWidth: spec.size === "story" ? 360 : spec.size === "square" ? 560 : "100%" }} dangerouslySetInnerHTML={{ __html: svg }} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={exportPng}>Download PNG</Button>
          <Button variant="outline" onClick={exportSvg}>Download SVG</Button>
          {message ? <span role="status" className="text-sm text-muted-foreground">{message}</span> : null}
        </div>
      </section>

      <section aria-label="Controls" className="flex flex-col gap-4">
        <Field label="Template"><Choice value={spec.template} onChange={pickTemplate} options={TEMPLATES} /></Field>
        <Field label="Size"><Choice<BannerSize> value={spec.size} onChange={(size) => patch({ size })} options={(Object.keys(SIZES) as BannerSize[]).map((id) => ({ id, label: SIZES[id].label }))} /></Field>
        <Field label="Theme"><Choice<BannerTheme> value={spec.theme} onChange={(theme) => patch({ theme })} options={(Object.keys(THEMES) as BannerTheme[]).map((id) => ({ id, label: id }))} /></Field>
        <Field label="Headline"><Input value={spec.headline} maxLength={80} onChange={(e) => patch({ headline: e.target.value })} /></Field>
        {spec.template !== "scene" ? <Field label="Subline"><Input value={spec.subline} maxLength={120} onChange={(e) => patch({ subline: e.target.value })} /></Field> : null}
        {spec.template === "levelup" ? <Field label="Badge (empty hides it)"><Input value={spec.badge ?? ""} maxLength={32} onChange={(e) => patch({ badge: e.target.value })} /></Field> : null}
        <Field label="Button text (empty hides it)"><Input value={spec.cta} maxLength={24} onChange={(e) => patch({ cta: e.target.value })} /></Field>

        <Field label="Save this banner">
          <Input placeholder="Banner name" value={bannerName} onChange={(e) => setBannerName(e.target.value)} disabled={!writable} />
          <Button variant="outline" onClick={saveBanner} disabled={!writable}>Save to library</Button>
        </Field>
        <Field label={`Saved banners (${banners.length})`}>
          {banners.map((b) => (
            <div key={b.id} className="flex items-center justify-between gap-2 text-sm">
              <button type="button" className="cursor-pointer truncate text-left font-medium" onClick={() => setSpec(b.spec)}>{b.name}</button>
              {writable ? <button type="button" className="cursor-pointer text-xs text-destructive" onClick={() => remove("banner", b.id)}>Delete</button> : null}
            </div>
          ))}
        </Field>
      </section>
    </div>
  );
}
