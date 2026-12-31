import { icon3dById } from "./icons3d";

export type BannerTemplate = "hero" | "center" | "alert" | "levelup" | "scene";
export type BannerSize = "wide" | "square" | "story";
export type BannerTheme = "brand" | "light" | "dark" | "sunset";

export type BannerSpec = {
  template: BannerTemplate;
  size: BannerSize;
  theme: BannerTheme;
  headline: string;
  subline: string;
  cta: string;
  /** Icon id: a built-in 3D icon ("coin") or a library asset ("asset:<id>"). */
  icon: string;
  accents: string[];
  /** Optional pill under the subline, e.g. "Level 4 · 1,000 XP". */
  badge?: string;
};

/** How to draw an icon id: inline SVG markup, or an image href (a data URL when exporting). */
export type IconSource = { svg: string } | { href: string; /** width / height of the raster; default 1 */ aspect?: number };
export type IconMap = Record<string, IconSource>;

export const SIZES: Record<BannerSize, { w: number; h: number; label: string }> = {
  wide: { w: 1200, h: 400, label: "Wide 1200×400" },
  square: { w: 1080, h: 1080, label: "Square 1080×1080" },
  story: { w: 1080, h: 1920, label: "Story 1080×1920" },
};

export const THEMES: Record<BannerTheme, { bg: string; bg2: string; text: string; sub: string; btn: string; btnText: string; deco: string; pill: string; pillText: string }> = {
  brand: { bg: "#2131dc", bg2: "#2131dc", text: "#ffffff", sub: "#d9dafd", btn: "#ffffff", btnText: "#2131dc", deco: "#ffffff", pill: "#1823a8", pillText: "#ffffff" },
  light: { bg: "#f4f5fd", bg2: "#f4f5fd", text: "#111322", sub: "#4a4f6a", btn: "#2131dc", btnText: "#ffffff", deco: "#2131dc", pill: "#e1e4fb", pillText: "#1823a8" },
  dark: { bg: "#1823a8", bg2: "#1823a8", text: "#ffffff", sub: "#d9dafd", btn: "#ffffff", btnText: "#1823a8", deco: "#737efa", pill: "#2131dc", pillText: "#ffffff" },
  sunset: { bg: "#c2410c", bg2: "#c2410c", text: "#ffffff", sub: "#ffeedd", btn: "#ffffff", btnText: "#9a3412", deco: "#ffffff", pill: "#9a3412", pillText: "#ffffff" },
};

export const TEMPLATE_DEFAULTS: Record<BannerTemplate, Pick<BannerSpec, "headline" | "subline" | "cta" | "icon" | "theme" | "accents" | "badge">> = {
  hero: { headline: "Learn the words you save", subline: "Practice in 2 minutes a day.", cta: "Start practice", icon: "asset:pose-cheer", theme: "brand", accents: [] },
  center: { headline: "Your daily goal is waiting", subline: "100 XP keeps your streak alive.", cta: "Play now", icon: "asset:trophy", theme: "light", accents: [] },
  alert: { headline: "Your streak ends tonight", subline: "One round saves it.", cta: "Save my streak", icon: "asset:flame", theme: "brand", accents: [] },
  levelup: { headline: "Level up!", subline: "You reached a new rank.", cta: "See rewards", icon: "asset:coin", theme: "dark", accents: [], badge: "Level 4 · 1,000 XP" },
  scene: { headline: "Practice makes streaks", subline: "Two minutes a day.", cta: "Play now", icon: "asset:scene-trophy", theme: "light", accents: [] },
};

export function defaultSpec(template: BannerTemplate = "hero"): BannerSpec {
  return { template, size: "wide", ...TEMPLATE_DEFAULTS[template] };
}

export function escapeXml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** Greedy word wrap by approximate glyph count. */
export function wrapText(text: string, maxChars: number, maxLines = 4): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = `${kept[maxLines - 1].replace(/[.,;:!?]*$/, "")}…`;
    return kept;
  }
  return lines;
}

/** Wrap into the fewest lines, then narrow the width so lines are even (no orphan last word). */
export function balancedWrap(text: string, maxChars: number, maxLines = 4): string[] {
  const first = wrapText(text, maxChars, maxLines);
  if (first.length < 2) return first;
  for (let width = Math.ceil(text.trim().length / first.length); width <= maxChars; width++) {
    const lines = wrapText(text, width, maxLines);
    if (lines.length === first.length && lines.every((l) => !l.endsWith("…"))) return lines;
  }
  return first;
}

/** Built-in icons resolve themselves; library assets must be supplied in `icons`. */
export function resolveIcon(id: string, icons: IconMap): IconSource | null {
  if (icons[id]) return icons[id];
  const builtin = icon3dById(id);
  return builtin ? { svg: builtin.svg } : null;
}

let uid = 0;

function iconDims(id: string, icons: IconMap, maxW: number, maxH: number): { w: number; h: number } {
  const source = resolveIcon(id, icons);
  const aspect = source && "href" in source && source.aspect && source.aspect > 0 ? source.aspect : 1;
  const w = Math.min(maxW, maxH * aspect);
  return { w: Math.round(w), h: Math.round(w / aspect) };
}

function drawIcon(id: string, icons: IconMap, x: number, y: number, w: number, h: number, rotate = 0): string {
  const source = resolveIcon(id, icons);
  if (!source) return "";
  const transform = `translate(${x} ${y}) rotate(${rotate} ${w / 2} ${h / 2})`;
  if ("href" in source) {
    return `<image href="${escapeXml(source.href)}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" transform="${transform}"/>`;
  }
  // Namespace gradient ids so two different icons never collide.
  const tag = `u${uid++}`;
  const svg = source.svg.replace(/id="([^"]+)"/g, `id="${tag}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#${tag}-$1)`);
  return `<svg x="0" y="0" width="${w}" height="${h}" viewBox="0 0 100 100" transform="${transform}" overflow="visible">${svg}</svg>`;
}

export function renderBannerSvg(spec: BannerSpec, icons: IconMap = {}): string {
  uid = 0;
  const { w, h } = SIZES[spec.size];
  const t = THEMES[spec.theme];
  const landscape = w / h > 1.3;
  // Wide: text one side, icon the other (mirrored for center/levelup). Square/story: icon on top.
  const mode: "right" | "left" | "stack" = !landscape ? "stack" : spec.template === "center" || spec.template === "levelup" ? "left" : "right";
  const stacked = mode === "stack";
  const scene = spec.template === "scene";
  const story = spec.size === "story";

  const headSize = Math.round(scene ? (landscape ? h * 0.15 : story ? w * 0.13 : w * 0.08) : landscape ? h * 0.13 : story ? w * 0.115 : w * 0.072);
  const subSize = Math.round(headSize * 0.5);
  const ctaSize = Math.round(headSize * 0.4);
  const badgeSize = Math.round(headSize * 0.4);
  const textW = stacked ? w * 0.86 : w * 0.44;
  const anchor = stacked ? "middle" : "start";
  const textX = stacked ? w / 2 : mode === "right" ? w * 0.07 : w * 0.45;
  const maxChars = Math.max(8, Math.floor(textW / (headSize * 0.54)));
  const headline = spec.template === "alert" ? spec.headline.toUpperCase() : spec.headline;
  const headLines = balancedWrap(headline, maxChars, 3);
  const subLines = scene ? [] : balancedWrap(spec.subline, Math.floor(textW / (subSize * 0.52)), 2);

  const lineH = headSize * 1.12;
  const subLineH = subSize * 1.3;
  const btnH = spec.cta ? Math.round(ctaSize * 2.3) : 0;
  const btnW = Math.round(Math.max(spec.cta.length * ctaSize * 0.62 + ctaSize * 2.4, ctaSize * 7));
  // The badge is a level-up element; a stale value from another template must never render.
  const badgeText = spec.template === "levelup" ? (spec.badge?.trim() ?? "") : "";
  const pillH = badgeText ? Math.round(badgeSize * 2.1) : 0;
  const pillW = badgeText ? Math.round(badgeText.length * badgeSize * 0.58 + badgeSize * 2.2) : 0;
  const gap = headSize * (story ? 0.4 : 0.45);
  const textH = headLines.length * lineH + gap * 0.6 + subLines.length * subLineH + (badgeText ? gap * 0.8 + pillH : 0) + (spec.cta ? gap + btnH : 0);

  // Hero art: dominant focal point. Wide fills the text-free half; stacked fills ~60% of the width.
  const margin = h * 0.07;
  const iconGap = headSize * (stacked ? (story ? 0.7 : 0.9) : 0);
  let maxIconW = stacked ? (story ? w * 0.85 : Math.min(w * 0.66, 760)) : Math.min(w * 0.4, 520);
  let maxIconH = stacked ? h * (story ? 0.5 : 0.45) : h * 0.8;
  if (stacked) maxIconH = Math.min(maxIconH, h - 2 * margin - textH - iconGap);
  if (scene) {
    // Full-bleed art anchored to the bottom (stacked) or bottom-right (wide); text sits on the clean area.
    maxIconW = stacked ? w : w * 0.54;
    maxIconH = stacked ? h * (story ? 0.46 : 0.55) : h;
  }
  let dims = iconDims(spec.icon, icons, maxIconW, maxIconH);
  const iconH = resolveIcon(spec.icon, icons) ? dims.h : 0;
  if (!iconH) dims = { w: 0, h: 0 };
  const blockH = stacked ? dims.h + (dims.h ? iconGap : 0) + textH : textH;
  // Optical centre sits a little above the geometric centre.
  const top = Math.max(margin * 0.6, (h - blockH) / 2 - (story ? h * 0.03 : 0));

  let iconX = mode === "right" ? w * 0.77 - dims.w / 2 : mode === "left" ? w * 0.23 - dims.w / 2 : w / 2 - dims.w / 2;
  let iconY = stacked ? top : h / 2 - dims.h / 2;
  let textTop = stacked ? top + dims.h + (dims.h ? iconGap : 0) : top;
  if (scene) {
    iconX = stacked ? (w - dims.w) / 2 : w - dims.w;
    iconY = h - dims.h;
    const area = stacked ? h - dims.h : h;
    textTop = Math.max(margin, (area - textH) * (stacked ? 0.58 : 0.5));
  }

  const headY = textTop + headSize * 0.85;
  const headBlock = headLines
    .map((line, i) => `<text x="${textX}" y="${(headY + i * lineH).toFixed(0)}" text-anchor="${anchor}" font-size="${headSize}" font-weight="800" fill="${t.text}">${escapeXml(line)}</text>`)
    .join("");
  const subTop = textTop + headLines.length * lineH + gap * 0.6;
  const subBlock = subLines
    .map((line, i) => `<text x="${textX}" y="${(subTop + subSize * 0.85 + i * subLineH).toFixed(0)}" text-anchor="${anchor}" font-size="${subSize}" font-weight="500" fill="${t.sub}">${escapeXml(line)}</text>`)
    .join("");
  const pillY = subTop + subLines.length * subLineH + gap * 0.8;
  const pillX = stacked ? w / 2 - pillW / 2 : textX;
  const pill = badgeText
    ? `<rect x="${pillX.toFixed(0)}" y="${pillY.toFixed(0)}" width="${pillW}" height="${pillH}" rx="${pillH / 2}" fill="${t.pill}"/><text x="${(pillX + pillW / 2).toFixed(0)}" y="${(pillY + pillH / 2 + badgeSize * 0.35).toFixed(0)}" text-anchor="middle" font-size="${badgeSize}" font-weight="700" fill="${t.pillText}">${escapeXml(badgeText)}</text>`
    : "";
  const btnY = (badgeText ? pillY + pillH : subTop + subLines.length * subLineH) + gap;
  const btnX = stacked ? w / 2 - btnW / 2 : textX;
  const btn = spec.cta
    ? `<rect x="${btnX.toFixed(0)}" y="${btnY.toFixed(0)}" width="${btnW}" height="${btnH}" rx="${btnH / 2}" fill="${t.btn}"/><text x="${(btnX + btnW / 2).toFixed(0)}" y="${(btnY + btnH / 2 + ctaSize * 0.35).toFixed(0)}" text-anchor="middle" font-size="${ctaSize}" font-weight="800" fill="${t.btnText}">${escapeXml(spec.cta)}</text>`
    : "";

  // Only accents the user chose, tucked against the main icon (drawn in front of it), never floating in corners.
  const a = Math.round(Math.min(dims.w, dims.h) * 0.4);
  const clamp = (v: number, max: number) => Math.max(0, Math.min(v, max - a));
  const spots: [number, number, number][] = [
    [iconX + dims.w - a * 0.65, iconY + dims.h - a * 0.85, 8],
    [iconX - a * 0.35, iconY + dims.h - a * 0.9, -8],
    [iconX + dims.w - a * 0.8, iconY - a * 0.1, 10],
  ];
  const accents = dims.w
    ? spec.accents.slice(0, 3).map((id, i) => drawIcon(id, icons, clamp(spots[i][0], w), clamp(spots[i][1], h), a, a, spots[i][2])).join("")
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"><rect width="${w}" height="${h}" fill="${t.bg}"/>${drawIcon(spec.icon, icons, iconX, iconY, dims.w, dims.h)}${accents}${headBlock}${subBlock}${pill}${btn}</svg>`;
}
