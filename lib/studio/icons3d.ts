/**
 * "3D" icons drawn by one rule so they read as a set:
 *   1. a flat offset copy of the shape (the extrusion), 6 units down
 *   2. the face: flat base colour
 *   3. a 5-unit darker same-hue outline with round joins
 *   4. one curved white highlight stroke
 * No blobs, no per-icon gradients. 100x100 box, ids must stay unique per file.
 */

export type Icon3d = { id: string; name: string; svg: string };

const HL = (d: string, clip: string) =>
  `<g clip-path="url(#${clip})"><path d="${d}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/></g>`;

/** Extrusion: flat copy of the shape 6 units down, same hue but darker. */
const SIDE = (path: string, side: string, w = 5) =>
  `<g transform="translate(0 6)"><path d="${path}" fill="${side}" stroke="${side}" stroke-width="${w}" stroke-linejoin="round"/></g>`;

/** Build an icon from one path: extrusion, face, optional inner detail, outline, highlight. */
function solid(opts: { path: string; face: string; edge: string; side: string; highlight: string; inner?: string; clip: string }) {
  const { path, face, edge, side, highlight, inner = "", clip } = opts;
  return `<defs><clipPath id="${clip}"><path d="${path}"/></clipPath></defs>
${SIDE(path, side)}
<path d="${path}" fill="${face}"/>
${inner}
<path d="${path}" fill="none" stroke="${edge}" stroke-width="5" stroke-linejoin="round"/>
${HL(highlight, clip)}`;
}

function starPath(cx: number, cy: number, R: number, r: number) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (-90 + i * 36) * (Math.PI / 180);
    const d = i % 2 ? r : R;
    return `${(cx + d * Math.cos(a)).toFixed(1)} ${(cy + d * Math.sin(a)).toFixed(1)}`;
  });
  return `M${pts.join("L")}z`;
}

const CIRCLE = "M50 12a38 38 0 1 0 .01 0z";
const STAR = "M50 10l11.5 24 26.5 3.2-19.5 18.2 5 26.2L50 68.6 26.5 81.6l5-26.2L12 37.2 38.5 34z";
const BOLT = "M60 8L20 54h24l-8 38 44-52H56z";
const FLAME = "M50 8c3 15 25 24 25 47 0 18-11 31-25 31S25 73 25 55c0-11 5-17 9-23 1 7 5 11 9 11-3-14-1-26 7-35z";
const GEM = "M28 24h44l15 19-37 43L13 43z";
const CUP = "M24 14h52v17c0 18-11 29-26 29S24 49 24 31z";
const COIN_STAR = starPath(50, 51, 17, 7.5);
const HANDLE_L = "M27 19H15Q6 19 6 29Q6 44 28 48";
const HANDLE_R = "M73 19H85Q94 19 94 29Q94 44 72 48";
const BASE = "M28 74h44v14H28z";

const handle = (d: string) =>
  `<g transform="translate(0 6)"><path d="${d}" fill="none" stroke="#d98f00" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g><path d="${d}" fill="none" stroke="#b87400" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#f5a800" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;

export const ICONS_3D: Icon3d[] = [
  {
    id: "coin",
    name: "Coin",
    svg: solid({
      path: CIRCLE, face: "#f5a800", edge: "#b87400", side: "#d98f00", clip: "k-coin",
      inner: `<circle cx="50" cy="50" r="32" fill="none" stroke="#b87400" stroke-width="5" stroke-dasharray="2.4 2.627" opacity=".55"/><circle cx="50" cy="50" r="27" fill="#ffc530" stroke="#b87400" stroke-width="3"/><g transform="translate(0 2)"><path d="${COIN_STAR}" fill="#b87400" stroke="#b87400" stroke-width="2" stroke-linejoin="round"/></g><path d="${COIN_STAR}" fill="#fff3b8" stroke="#fff3b8" stroke-width="2" stroke-linejoin="round"/>`,
      highlight: "M22.5 36A30 30 0 0 1 40 21",
    }),
  },
  {
    id: "trophy",
    name: "Trophy",
    svg: `<defs><clipPath id="k-base"><path d="${BASE}"/></clipPath></defs>${handle(HANDLE_L)}${handle(HANDLE_R)}
<rect x="44" y="50" width="12" height="28" fill="#d98f00" stroke="#b87400" stroke-width="4" stroke-linejoin="round"/>
${SIDE(BASE, "#111a7a")}<path d="${BASE}" fill="#2131dc" stroke="#16209c" stroke-width="5" stroke-linejoin="round"/>${HL("M35 80H41", "k-base")}
${solid({
      path: CUP, face: "#f5a800", edge: "#b87400", side: "#d98f00", clip: "k-cup",
      highlight: "M32 22Q31 38 40 48",
    })}`,
  },
  {
    id: "flame",
    name: "Flame",
    svg: solid({
      path: FLAME, face: "#ff6a1f", edge: "#b83a0a", side: "#d9501a", clip: "k-flame",
      inner: `<path d="M52 50c2 8 11 12 11 23 0 8-5 12-11 12s-11-4-11-12c0-6 3-10 5-13 1 3 3 5 5 5-1-6-1-10 1-15z" fill="#ffd54a" stroke="#d98f00" stroke-width="3" stroke-linejoin="round"/>`,
      highlight: "M32 58Q31 49 37 43",
    }),
  },
  {
    id: "star",
    name: "Star",
    svg: solid({
      path: STAR, face: "#f5a800", edge: "#b87400", side: "#d98f00", clip: "k-star",
      highlight: "M47 20Q45 27 46 33",
    }),
  },
  {
    id: "gem",
    name: "Gem",
    svg: `<defs><clipPath id="k-gem"><path d="${GEM}"/></clipPath></defs>${SIDE(GEM, "#111a7a")}
<g clip-path="url(#k-gem)"><path d="M13 43l15-19h10l0 19z" fill="#9da5f5"/><path d="M28 24h44l-10 19H38z" fill="#c3c8fa"/><path d="M72 24l15 19H62z" fill="#6f7bef"/><path d="M13 43h25l12 43z" fill="#3847e3"/><path d="M38 43h24L50 86z" fill="#2131dc"/><path d="M62 43h25L50 86z" fill="#1b28b4"/></g>
<path d="${GEM}" fill="none" stroke="#16209c" stroke-width="5" stroke-linejoin="round"/>
${HL("M24 40Q25 34 29 30", "k-gem")}`,
  },
  {
    id: "bolt",
    name: "Bolt",
    svg: solid({
      path: BOLT, face: "#f5a800", edge: "#b87400", side: "#d98f00", clip: "k-bolt",
      highlight: "M54 19Q46 33 38 43",
    }),
  },
];

export function icon3dById(id: string): Icon3d | undefined {
  return ICONS_3D.find((icon) => icon.id === id);
}
