/*
  The Long Road to Dawnspire: what grows along the edge of the wood. Ferns,
  roots, mossy stones, a log now and then, and toadstools that give off a
  little light once it's dark. All of it stands on the wood's own squares, so
  nothing here is ever in your way, and it's one picture, kept with the place.
*/
import { bayer } from "./places.js?v=k3";
import { T } from "./castle.js?v=k3";
import { chance as grain } from "./touch.js?v=k3";
import { spare } from "./slack.js?v=k3";

const I = { k: "#10282c", d: "#1a3f3c", g: "#2f6048", h: "#4f8a50", l: "#7cb45c", y: "#b4d878", b: "#4c3230", w: "#7a5440", o: "#a87c54", c: "#d8b07c", r: "#a83c44", p: "#e0605c", q: "#ff9c88", e: "#f8f0dc", f: "#c8b8a4", s: "#4c5c68", t: "#74889a", u: "#a4b8bc", 1: "#3cb0a4", 2: "#8cf0d4", 3: "#f0fff4" };
const PICS = {
  fern: [
    ".....l...h.....",
    "..h.lh..hl..l..",
    ".lhh.lh.lh.hhl.",
    "lh.hh.lhh.hh.hh",
    "h.lhhhhhhhhhl.h",
    "..h.hhghhghh.h.",
    ".h.hhggdggghh..",
    "...hgdkgkdgh...",
    "....dkkdkkd....",
  ],
  sprig: [
    "...l....l..",
    ".l.h.l.h.l.",
    ".hh.hhh.hh.",
    "h.hhhghhh.h",
    "..hggdggh..",
    "...dkdkd...",
  ],
  caps: [
    "....ppq......",
    "..ppqeppr....",
    ".rpepppepr...",
    ".krrrrrrrk.p.",
    "...kfek..pqpr",
    "....fe..rrprr",
    ".qp.fe...kfk.",
    "rprrfe...gfg.",
    ".kfkgfgh.hgh.",
    ".gfghghgh.g..",
  ],
  log: [
    "......lll..yl........",
    "..kklllhlllllhhlkkk..",
    ".kohhlhhllhhllhhwwbk.",
    "kcock.wwhhwwwhhwwwwbk",
    "kockokwwwwwwwwwwwbwbk",
    "kcockowwbwwwwbbwwwwbk",
    "kookokbbwwwwwwwwbbwbk",
    ".kckobbbbbbbbbbbbbbk.",
    "..kkkhkkgkkkkhkkkkk..",
    "...g.h.gh..g.h..g....",
  ],
  stone: [
    "....llyl....",
    "..kllhllhk..",
    ".khhuuthhtk.",
    "khuuttttthsk",
    "kuuttttttssk",
    "kuttttstsssk",
    ".kttssssssk.",
    ".hkkkkkkkkh.",
    "..g.h..gh...",
  ],
  root: [
    "kk..........",
    "wwkk....kkk.",
    "owwwkkkkwwbk",
    "bbwwwwwwwbbk",
    "kkbbkkbbbkk.",
    "..kk..kkk...",
  ],
};
PICS.lit = PICS.caps.map((r) => r.replace(/[pqre]/g, (k) => ({ r: "1", p: "2", q: "3", e: "3" }[k])));
const WIDE = Object.fromEntries(Object.entries(PICS).map(([n, R]) => [n, [Math.max(...R.map((r) => r.length)), R.length]]));

export const wooded = (p) => p.look === "forest" && !p.under;

// Where each thing goes, worked out once from the place itself.
export function grown(p, { PX, PY }) {
  if (p.nook !== undefined) return p.nook;
  const lone = new Set((p.stray || []).map(([x, y]) => y * p.w + x)), out = [], solid = (x, y) => ((p.t[Math.max(0, Math.min(p.h - 1, y))] || [])[Math.max(0, Math.min(p.w - 1, x))]) === "#", bare = (x, y) => { const c = (p.t[y] || [])[x]; return c !== undefined && ".,:".includes(c); };
  const road = (x, y) => [[0, 0], [1, 0], [-1, 0]].some(([i, j]) => (p.t[y + j] || [])[x + i] === ":");
  const put = (name, x, y, flip) => { if (!out.some((o) => Math.abs(o.x - x) < 24 && Math.abs(o.y - y) < 13)) out.push({ name, x: Math.round(x), y: Math.round(y), flip }); };
  for (let y = 1; y < p.h - 1; y += 1) for (let x = 0; x < p.w; x += 1) {
    if (!solid(x, y) || lone.has(y * p.w + x)) continue;
    const a = (x + PX) * T, b = (y + PY) * T, v = grain(x, y, 71), w = grain(y, x, 72);
    if (bare(x, y + 1) && !road(x, y + 1)) { // the wood's front: things at the foot of it
      if (v < 0.62) put(w < 0.3 ? "fern" : w < 0.5 ? "caps" : w < 0.64 ? "stone" : w < 0.78 && solid(x + 1, y) && bare(x + 1, y + 1) ? "log" : w < 0.88 ? "root" : "sprig", a + 8 + (v - 0.3) * 8, b + T + 3, v > 0.3);
    } else for (const d of [-1, 1]) if (bare(x + d, y) && !road(x + d, y) && v < 0.5) put(w < 0.44 ? "fern" : w < 0.62 ? "caps" : w < 0.76 ? "stone" : "sprig", a + 8 + d * 5, b + 13, d > 0);
  }
  Object.defineProperty(p, "nook", { value: out, enumerable: false, configurable: true, writable: true });
  return out;
}

const kept = new Map();
function pic(name, flip) {
  const key = name + (flip ? 1 : 0);
  if (!kept.has(key)) {
    spare();
    const [w, h] = WIDE[name], c = document.createElement("canvas"), x = c.getContext("2d"); [c.width, c.height] = [w, h];
    PICS[name].forEach((r, j) => [...r].forEach((k, i) => { if (I[k]) { x.fillStyle = I[k]; x.fillRect(flip ? w - 1 - i : i, j, 1, 1); } }));
    kept.set(key, c);
  }
  return kept.get(key);
}

export function understory(ctx, p, at, from, to) {
  for (const o of grown(p, at)) {
    if (o.y < from || o.y - 14 > to) continue;
    const c = pic(o.name, o.flip), l = o.x - (c.width >> 1);
    ctx.fillStyle = "rgba(12,32,36,.3)"; ctx.fillRect(l + 2, o.y - 2, c.width - 2, 3);
    ctx.drawImage(c, l, o.y - c.height);
  }
}

// After dark the toadstools give off a little light, in dots, and breathe.
let halo = null;
export function glowing(p, at, tick) {
  if (!halo) halo = [0, 1, 2].map((n) => { spare(); const r = 13 + n, c = document.createElement("canvas"), x = c.getContext("2d"); c.width = c.height = r * 2 + 1; x.fillStyle = "#8cf0d4"; for (let j = -r; j <= r; j += 1) for (let i = -r; i <= r; i += 1) { const v = 1 - Math.hypot(i, j * 1.25) / r; if (v > 0 && v * v * 13 > bayer(i + 32, j + 32)) x.fillRect(i + r, j + r, 1, 1); } return c; });
  return grown(p, at).filter((o) => o.name === "caps").map((o) => ({ y: o.y - 9, z: 0, paint: (ctx) => {
    const c = halo[Math.round(Math.sin(tick / 50 + o.x) + 1)], s = pic("lit", o.flip);
    ctx.globalAlpha = 0.6; ctx.drawImage(c, o.x - (c.width >> 1), o.y - 6 - (c.width >> 1)); ctx.globalAlpha = 1;
    ctx.drawImage(s, o.x - (s.width >> 1), o.y - s.height);
  } }));
}
