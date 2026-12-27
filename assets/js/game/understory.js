/*
  The Long Road to Dawnspire: what's along the edge of a place. Ferns and
  toadstools under the wood, cacti and old bones below the cliffs, crystals
  in the caves, and whatever Lord Umber keeps in his cellars. All of it stands
  on squares you couldn't walk on anyway, so nothing here is ever in your way.
  Toadstools and crystals give off a little light of their own.
*/
import { T } from "./castle.js?v=k3";
import { chance as grain } from "./touch.js?v=k3";
import { fine, lay } from "./fine.js?v=k3";
import { dith } from "./tiles.js?v=k3";

// The drawings are nook/* in n-props (tools/dawnspire-art/lift/places.py).
// What's in each place, by how often: at the foot of a wall, and up the side of one.
const KITS = {
  forest: { often: 0.62, sides: 0.5, front: [["fern", 0.3], ["caps", 0.2], ["stone", 0.14], ["log", 0.14, 2], ["root", 0.1], ["sprig", 0.12]], side: [["fern", 0.44], ["caps", 0.18], ["stone", 0.14], ["sprig", 0.24]] },
  desert: { often: 0.42, sides: 0.1, front: [["cactus", 0.24], ["pads", 0.2], ["brush", 0.3], ["bones", 0.26, 2]], side: [["pads", 1]] },
  cave: { often: 0.5, sides: 0.3, apart: 44, front: [["gem-blue", 0.3], ["spike", 0.26], ["gem-green", 0.2], ["gem-rose", 0.24]], side: [["spike", 0.4], ["gem-blue", 0.3], ["gem-green", 0.3]] },
  cellars: { often: 0.66, sides: 0.3, apart: 30, front: [["casks", 0.3, 3], ["bottles", 0.22], ["cask", 0.14], ["grate", 0.16], ["lit", 0.18]], side: [["lit", 1]] },
};
const GLOW = { "gem-blue": "rgba(120,200,255,A)", "gem-rose": "rgba(255,150,220,A)", "gem-green": "rgba(130,255,200,A)", grate: "rgba(110,230,200,A)", lit: "rgba(130,255,200,A)" };

const kit = (p) => (p.look === "forest" && p.under ? null : KITS[p.look === "ruins" ? "desert" : p.look] || null);
export const edged = (p) => !!kit(p);
const LOW = { casks: "row", bottles: "cask", cactus: "pads", grate: "cask" }; // instead, where somebody could walk behind it
// A rock on its own, or something growing.
export const lone = (a, b) => (grain(a, b, 9) < 0.5 ? "cactus" : "pads");
export const prickly = (a, b) => grain(a, b, 8) < 0.5;
const choose = (list, v, room) => { let n = 0; for (const [name, share, wide = 1] of list) { n += share; if (v < n) return wide <= room ? name : list.find((q) => !q[2])[0]; } return null; };

// Where each thing goes, worked out once from the place itself.
export function grown(p, { PX, PY, past = [] }) {
  if (p.nook !== undefined) return p.nook;
  const K = kit(p), out = [], lone = new Set((p.stray || []).map(([x, y]) => y * p.w + x));
  const solid = (x, y) => ((p.t[Math.max(0, Math.min(p.h - 1, y))] || [])[Math.max(0, Math.min(p.w - 1, x))]) === "#" && !lone.has(y * p.w + x), bare = (x, y) => { const c = (p.t[y] || [])[x]; return c !== undefined && ".,:".includes(c); };
  const road = (x, y) => [[0, 0], [1, 0], [-1, 0]].some(([i, j]) => (p.t[y + j] || [])[x + i] === ":"), door = (x, y) => p.exits.some((e) => Math.abs(e.y - y) < 3 && x > e.x - 2 && x < e.x + (e.w || 1) + 1) || Object.values(p.links).some((l) => Math.abs(l.x - x) < 3 && Math.abs(l.y - y) < 3);
  const put = (name, x, y, flip, tall = 13) => { if (name && !out.some((o) => Math.abs(o.x - x) < (K.apart || 24) && Math.abs(o.y - y) < tall)) out.push({ name, x: Math.round(x), y: Math.round(y), flip }); };
  for (let y = 1; y < p.h - 1; y += 1) for (let x = 0; x < p.w; x += 1) {
    if (!solid(x, y) || door(x, y)) continue;
    const a = (x + PX) * T, b = (y + PY) * T, v = grain(x, y, 71), w = grain(y, x, 72), low = !solid(x, y - 1) || y < 2, foot = (i) => solid(i, y) && bare(i, y + 1) && !road(i, y + 1);
    if (foot(x)) { // the front of it: things at the foot of the wall
      const wide = !foot(x + 1) || !solid(x + 1, y) ? 1 : !foot(x + 2) || !solid(x + 2, y) ? 2 : 3, pick = v < K.often ? choose(K.front, w, wide) : null, name = pick && (low || !solid(x + 1, y - 1)) ? LOW[pick] || pick : pick, long = pick ? (K.front.find((q) => q[0] === pick)[2] || 1) : 1;
      if (name) put(name, a + long * 8 + (long > 1 ? 0 : (v / K.often - 0.5) * 6), b + T + (p.look === "cellars" ? 1 : 3), v > K.often / 2 && long < 3);
    } else for (const d of [-1, 1]) if (bare(x + d, y) && !road(x + d, y) && v < K.sides) put(choose(K.side, w, 1), a + 8 + d * 5, b + 13, d > 0, 34);
  }
  // Up on the cliffs it's only more cliff, so that has steps in it.
  if (p.look === "desert") for (let y = -PY + 1; y < p.h + PY - 2; y += 1) for (let x = -PX + 1; x < p.w + PX - 2; x += 1) {
    const v = grain(x, y, 75); if (v > 0.55) continue;
    let ok = true; for (let j = -1; j <= 2 && ok; j += 1) for (let i = -1; i <= 3; i += 1) if (!solid(x + i, y + j)) { ok = false; break; }
    if (!ok || (Math.abs(x + 1.5 - p.w / 2) < 4.4 && (y < 3 || y > p.h - 4))) continue;
    const a = (x + PX) * T + 24, b = (y + PY + 2) * T + 4;
    if (past.some(([, i, j]) => Math.abs(i - x - 1.5) < 4 && j > y - 1 && j < y + 5) || out.some((o) => Math.abs(o.x - a) < 70 && Math.abs(o.y - b) < 46)) continue;
    out.push({ name: grain(y, x, 76) < 0.45 ? "mesa" : "cuts", x: a, y: b, flip: v < 0.27 });
  }
  Object.defineProperty(p, "nook", { value: out, enumerable: false, configurable: true, writable: true });
  return out;
}

export function understory(draw, p, at, from, to) {
  for (const o of grown(p, at)) if (o.y >= from && o.y - 44 <= to) draw(`nook/${o.name}`, o.x, o.y, o.flip);
}

// What gives off light where it's dark: for the lights in mapview.js.
export const lamps = (p, at, tick) => grown(p, at).filter((o) => GLOW[o.name]).map((o) => ({ x: o.x, y: o.y - 9, r: 17 + Math.round(Math.sin(tick / 46 + o.x)), c: GLOW[o.name] }));

// After dark the toadstools give off a little light, in dots, and breathe.
let halo = null;
export function glowing(p, at, tick, draw) {
  halo ||= [0, 1, 2].map((n) => { const r = 20 + n; return fine(r * 2 + 1, r * 2 + 1, (i, j) => { const v = 1 - Math.hypot(i - r, (j - r) * 1.25) / r; return v > 0 && v * v * 0.8 > dith(i, j) ? "sea:8" : 0; }); });
  return grown(p, at).filter((o) => o.name === "caps").map((o) => ({ y: o.y - 9, z: 0, paint: (ctx) => { ctx.globalAlpha = 0.6; lay(ctx, halo[Math.round(Math.sin(tick / 50 + o.x) + 1)], o.x, o.y - 6); ctx.globalAlpha = 1; draw(ctx, "nook/lit", o.x, o.y, { flip: o.flip }); } }));
}
