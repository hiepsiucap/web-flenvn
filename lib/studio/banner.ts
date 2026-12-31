import { icon3dById } from "./icons3d";

export type BannerTemplate = "hero" | "center" | "alert" | "levelup";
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
};

/** How to draw an icon id: inline SVG markup, or an image href (a data URL when exporting). */
export type IconSource = { svg: string } | { href: string };
export type IconMap = Record<string, IconSource>;

export const SIZES: Record<BannerSize, { w: number; h: number; label: string }> = {
  wide: { w: 1200, h: 400, label: "Wide 1200×400" },
  square: { w: 1080, h: 1080, label: "Square 1080×1080" },
  story: { w: 1080, h: 1920, label: "Story 1080×1920" },
};

export const THEMES: Record<BannerTheme, { bg: string; bg2: string; text: string; sub: string; btn: string; btnText: string; deco: string }> = {
  brand: { bg: "#2131dc", bg2: "#2131dc", text: "#ffffff", sub: "#d9dafd", btn: "#ffffff", btnText: "#2131dc", deco: "#ffffff" },
  light: { bg: "#f4f5fd", bg2: "#f4f5fd", text: "#111322", sub: "#4a4f6a", btn: "#2131dc", btnText: "#ffffff", deco: "#2131dc" },
  dark: { bg: "#111322", bg2: "#111322", text: "#ffffff", sub: "#b6b9d4", btn: "#3847e3", btnText: "#ffffff", deco: "#737efa" },
  sunset: { bg: "#ff7a2f", bg2: "#ff7a2f", text: "#ffffff", sub: "#fff1de", btn: "#ffffff", btnText: "#c2410c", deco: "#ffffff" },
};

export const TEMPLATE_DEFAULTS: Record<BannerTemplate, Pick<BannerSpec, "headline" | "subline" | "cta" | "icon" | "theme" | "accents">> = {
  hero: { headline: "Learn the words you save", subline: "Practice in 2 minutes a day.", cta: "Start practice", icon: "asset:penguin-game", theme: "brand", accents: ["coin"] },
  center: { headline: "Your daily goal is waiting", subline: "100 XP keeps your streak alive.", cta: "Play now", icon: "trophy", theme: "light", accents: [] },
  alert: { headline: "Your streak ends tonight", subline: "One round saves it.", cta: "Save my streak", icon: "flame", theme: "sunset", accents: [] },
  levelup: { headline: "Level up!", subline: "You reached a new rank.", cta: "See rewards", icon: "star", theme: "dark", accents: [] },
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

function drawIcon(id: string, icons: IconMap, x: number, y: number, size: number, rotate = 0): string {
  const source = resolveIcon(id, icons);
  if (!source) return "";
  const transform = `translate(${x} ${y}) rotate(${rotate} ${size / 2} ${size / 2})`;
  if ("href" in source) {
    return `<image href="${escapeXml(source.href)}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid meet" transform="${transform}"/>`;
  }
  // Namespace gradient ids so two different icons never collide.
  const tag = `u${uid++}`;
  const svg = source.svg.replace(/id="([^"]+)"/g, `id="${tag}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#${tag}-$1)`);
  return `<svg x="0" y="0" width="${size}" height="${size}" viewBox="0 0 100 100" transform="${transform}" overflow="visible">${svg}</svg>`;
}

export function renderBannerSvg(spec: BannerSpec, icons: IconMap = {}): string {
  uid = 0;
  const { w, h } = SIZES[spec.size];
  const t = THEMES[spec.theme];
  const landscape = w / h > 1.3;
  // Wide: text one side, icon the other (mirrored for center/levelup). Square/story: icon on top.
  const mode: "right" | "left" | "stack" = !landscape ? "stack" : spec.template === "center" || spec.template === "levelup" ? "left" : "right";
  const stacked = mode === "stack";

  const headSize = Math.round(landscape ? h * 0.13 : w * 0.075);
  const subSize = Math.round(headSize * 0.5);
  const ctaSize = Math.round(headSize * 0.4);
  const textW = stacked ? w * 0.8 : w * 0.5;
  const anchor = stacked ? "middle" : "start";
  const textX = stacked ? w / 2 : mode === "right" ? w * 0.07 : w * 0.43;
  const maxChars = Math.max(8, Math.floor(textW / (headSize * 0.54)));
  const headline = spec.template === "alert" ? spec.headline.toUpperCase() : spec.headline;
  const headLines = balancedWrap(headline, maxChars, 3);
  const subLines = balancedWrap(spec.subline, Math.floor((textW / (subSize * 0.52))), 2);

  const lineH = headSize * 1.12;
  const subLineH = subSize * 1.3;
  const btnH = spec.cta ? Math.round(ctaSize * 2.3) : 0;
  const btnW = Math.round(Math.max(spec.cta.length * ctaSize * 0.62 + ctaSize * 2.4, ctaSize * 7));
  const gap = headSize * 0.45;
  const textH = headLines.length * lineH + gap * 0.6 + subLines.length * subLineH + (spec.cta ? gap + btnH : 0);

  const iconSize = Math.round(stacked ? Math.min(w * 0.42, h * 0.3) : h * 0.6);
  const blockH = stacked ? iconSize + gap * 1.4 + textH : textH;
  const top = Math.max(h * 0.05, (h - blockH) / 2);

  const iconX = mode === "right" ? w * 0.76 - iconSize / 2 : mode === "left" ? w * 0.22 - iconSize / 2 : w / 2 - iconSize / 2;
  const iconY = stacked ? top : h / 2 - iconSize / 2;
  const textTop = stacked ? top + iconSize + gap * 1.4 : top;

  const headY = textTop + headSize * 0.85;
  const headBlock = headLines
    .map((line, i) => `<text x="${textX}" y="${(headY + i * lineH).toFixed(0)}" text-anchor="${anchor}" font-size="${headSize}" font-weight="800" fill="${t.text}">${escapeXml(line)}</text>`)
    .join("");
  const subTop = textTop + headLines.length * lineH + gap * 0.6;
  const subBlock = subLines
    .map((line, i) => `<text x="${textX}" y="${(subTop + subSize * 0.85 + i * subLineH).toFixed(0)}" text-anchor="${anchor}" font-size="${subSize}" font-weight="500" fill="${t.sub}">${escapeXml(line)}</text>`)
    .join("");
  const btnY = subTop + subLines.length * subLineH + gap;
  const btnX = stacked ? w / 2 - btnW / 2 : textX;
  const btn = spec.cta
    ? `<rect x="${btnX}" y="${btnY.toFixed(0)}" width="${btnW}" height="${btnH}" rx="${btnH / 2}" fill="${t.btn}"/><text x="${btnX + btnW / 2}" y="${(btnY + btnH / 2 + ctaSize * 0.35).toFixed(0)}" text-anchor="middle" font-size="${ctaSize}" font-weight="800" fill="${t.btnText}">${escapeXml(spec.cta)}</text>`
    : "";

  // One restrained accent per banner, and only the ones the user chose. No stripes, rays or loose circles.
  const accentSize = Math.round(iconSize * 0.3);
  const spots: [number, number, number][] = stacked
    ? [[w * 0.14, top + iconSize * 0.1, -12], [w * 0.74, top + iconSize * 0.45, 10], [w * 0.2, top + iconSize * 0.7, 8]]
    : mode === "right"
      ? [[w * 0.86, h * 0.1, 10], [w * 0.62, h * 0.62, -10], [w * 0.9, h * 0.66, 8]]
      : [[w * 0.06, h * 0.12, -10], [w * 0.36, h * 0.62, 10], [w * 0.05, h * 0.66, -8]];
  const accents = spec.accents.slice(0, 3).map((id, i) => drawIcon(id, icons, spots[i][0], spots[i][1], accentSize, spots[i][2])).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"><rect width="${w}" height="${h}" fill="${t.bg}"/>${accents}${drawIcon(spec.icon, icons, iconX, iconY, iconSize)}${headBlock}${subBlock}${btn}</svg>`;
}
