/**
 * "3D" icons drawn by one rule so they read as a set:
 *   1. a flat offset copy of the shape (the extrusion), 6 units down
 *   2. the face: flat base colour, lighter top half
 *   3. a 5-unit darker same-hue outline with round joins
 *   4. one curved white highlight stroke
 * No blobs, no per-icon gradients. 100x100 box, ids must stay unique per file.
 */

export type Icon3d = { id: string; name: string; svg: string };

/** Build an icon from one path: extrusion, face, light top, outline, highlight. */
function solid(opts: { path: string; face: string; light: string; edge: string; side: string; highlight: string; inner?: string; clip: string }) {
  const { path, face, light, edge, side, highlight, inner = "", clip } = opts;
  return `<defs><clipPath id="${clip}"><path d="${path}"/></clipPath></defs>
<g transform="translate(0 6)"><path d="${path}" fill="${side}" stroke="${side}" stroke-width="5" stroke-linejoin="round"/></g>
<path d="${path}" fill="${face}"/>
<g clip-path="url(#${clip})"><rect x="0" y="0" width="100" height="46" fill="${light}"/></g>
${inner}
<path d="${path}" fill="none" stroke="${edge}" stroke-width="5" stroke-linejoin="round"/>
<path d="${highlight}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
}

const CIRCLE = "M50 12a38 38 0 1 0 .01 0z";
const STAR = "M50 10l11.5 24 26.5 3.2-19.5 18.2 5 26.2L50 68.6 26.5 81.6l5-26.2L12 37.2 38.5 34z";
const BOLT = "M60 8L20 54h24l-8 38 44-52H56z";
const FLAME = "M50 8c3 15 25 24 25 47 0 18-11 31-25 31S25 73 25 55c0-11 5-17 9-23 1 7 5 11 9 11-3-14-1-26 7-35z";
const GEM_CROWN = "M28 24h44l15 19H13z";
const CUP = "M24 14h52v17c0 18-11 29-26 29S24 49 24 31z";

export const ICONS_3D: Icon3d[] = [
  {
    id: "coin",
    name: "Coin",
    svg: solid({
      path: CIRCLE, face: "#f5a800", light: "#ffcf3a", edge: "#b87400", side: "#d98f00", clip: "k-coin",
      inner: `<circle cx="50" cy="50" r="25" fill="none" stroke="#b87400" stroke-width="4" opacity=".6"/><path d="M50 36l4.5 9.5 10.5 1.2-7.8 7.2 2.2 10.4L50 58.8l-9.4 6.5 2.2-10.4-7.8-7.2 10.5-1.2z" fill="#fff3b8" stroke="#b87400" stroke-width="3" stroke-linejoin="round"/>`,
      highlight: "M24 36a28 28 0 0 1 14-15",
    }),
  },
  {
    id: "trophy",
    name: "Trophy",
    svg: `<path d="M26 22H14c0 14 6 22 16 25M74 22h12c0 14-6 22-16 25" fill="none" stroke="#b87400" stroke-width="11" stroke-linecap="round"/><path d="M26 22H14c0 14 6 22 16 25M74 22h12c0 14-6 22-16 25" fill="none" stroke="#f5a800" stroke-width="5" stroke-linecap="round"/>${solid({
      path: CUP, face: "#f5a800", light: "#ffcf3a", edge: "#b87400", side: "#d98f00", clip: "k-cup",
      inner: `<rect x="44" y="60" width="12" height="14" fill="#d98f00" stroke="#b87400" stroke-width="4" stroke-linejoin="round"/><rect x="28" y="74" width="44" height="14" rx="5" fill="#2131dc" stroke="#16209c" stroke-width="5" stroke-linejoin="round"/><rect x="32" y="77" width="36" height="3" rx="1.5" fill="#fff" opacity=".45"/>`,
      highlight: "M32 22v9c0 8 3 14 8 18",
    })}`,
  },
  {
    id: "flame",
    name: "Flame",
    svg: solid({
      path: FLAME, face: "#ff6a1f", light: "#ff9d3d", edge: "#b83a0a", side: "#d9501a", clip: "k-flame",
      inner: `<path d="M50 50c2 8 11 12 11 23 0 8-5 12-11 12s-11-4-11-12c0-6 3-10 5-13 1 3 3 5 5 5-1-6-1-10 1-15z" fill="#ffd54a" stroke="#d98f00" stroke-width="3" stroke-linejoin="round"/>`,
      highlight: "M35 44c-3 4-5 8-5 13",
    }),
  },
  {
    id: "star",
    name: "Star",
    svg: solid({
      path: STAR, face: "#f5a800", light: "#ffcf3a", edge: "#b87400", side: "#d98f00", clip: "k-star",
      highlight: "M50 20l-7 15-16 2",
    }),
  },
  {
    id: "gem",
    name: "Gem",
    svg: `<g transform="translate(0 6)"><path d="M28 24h44l15 19-37 43L13 43z" fill="#16209c" stroke="#16209c" stroke-width="5" stroke-linejoin="round"/></g>
<path d="M13 43h74L50 86z" fill="#2131dc"/>
<path d="M13 43l15-19 12 19zM40 43l10-19 10 19zM60 43l12-19 15 19z" fill="#737efa"/>
<path d="M28 24h22l-10 19z" fill="#9da5f5"/>
<path d="M13 43h27l10 43zM60 43h27L50 86z" fill="#3847e3"/>
<path d="M28 24h44l15 19-37 43L13 43z" fill="none" stroke="#16209c" stroke-width="5" stroke-linejoin="round"/>
<path d="M13 43h74M40 43l10-19 10 19M40 43l10 43 10-43" fill="none" stroke="#16209c" stroke-width="2.5" stroke-linejoin="round" opacity=".5"/>
<path d="M32 32l-6 8" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".85"/>`,
  },
  {
    id: "bolt",
    name: "Bolt",
    svg: solid({
      path: BOLT, face: "#f5a800", light: "#ffcf3a", edge: "#b87400", side: "#d98f00", clip: "k-bolt",
      highlight: "M54 18L34 44",
    }),
  },
];

export function icon3dById(id: string): Icon3d | undefined {
  return ICONS_3D.find((icon) => icon.id === id);
}
