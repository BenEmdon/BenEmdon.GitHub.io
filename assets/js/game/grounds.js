/*
  Lamplight Keep: the floors, the walls and the furniture.

  One picture of the ground for each room, painted once when you walk in,
  and a handful of things that stand on it. Every place on the road has
  its own: cobbles, dunes, wet sand, moss, barley, parquet, flagstones,
  stars. Everything is flat patches from a five-step ramp with a hard edge
  between them, the same as everybody who walks on it. The texture is in
  the shapes: a tuft, a chipped slab, a ripple.
*/

import { Surface, IDX, PAINTS, bayer, grain, mulberry32, hash } from "./pixels.js?v=k4";
import { Cel } from "./cel.js?v=k4";
import { T, OX, OY } from "./castle.js?v=k4";

/* ---------- noise ---------- */

const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const cloud = (x, y, k) => { const a = Math.floor(x); const b = Math.floor(y); const u = ease(x - a); const v = ease(y - b); return mix(mix(grain(a, b, k), grain(a + 1, b, k), u), mix(grain(a, b + 1, k), grain(a + 1, b + 1, k), u), v); };
const fog = (x, y, k) => cloud(x, y, k) * 0.65 + cloud(x * 2.1, y * 2.1, k + 1) * 0.35;

// The nearest of a scatter of points: which one, how far, which way, and
// how close the next one is. Leaves, cobbles and rock are all this.
function near(x, y, size, salt) {
  const cx = Math.floor(x / size);
  const cy = Math.floor(y / size);
  let best = 9;
  let next = 9;
  const out = { d: 9, dx: 0, dy: 0, id: 0, gap: 9 };
  for (let j = -1; j <= 1; j += 1) for (let i = -1; i <= 1; i += 1) {
    const px = (cx + i + 0.15 + grain(cx + i, cy + j, salt) * 0.7) * size;
    const py = (cy + j + 0.15 + grain(cx + i, cy + j, salt + 1) * 0.7) * size;
    const dx = (x - px) / size;
    const dy = (y - py) / size;
    const d = Math.hypot(dx, dy);
    if (d < best) { next = best; best = d; out.dx = dx; out.dy = dy; out.id = grain(cx + i, cy + j, salt + 2); } else if (d < next) next = d;
  }
  out.d = best;
  out.gap = next - best;
  return out;
}

const R = {};
for (const k of Object.keys(PAINTS)) R[k] = [0, 1, 2, 3, 4].map((i) => IDX[`${k}${i}`]);
// v from 0 to 1 on a ramp, one flat step or the next.
const step = (ramp, v) => { const f = v * 5 - 0.5; return ramp[f < 0.5 ? 0 : f < 1.5 ? 1 : f < 2.5 ? 2 : f < 3.5 ? 3 : 4]; };
const DOWN = [];
for (const [k, i] of Object.entries(IDX)) { const m = /^([a-z]+)([1-4])$/.exec(k); if (m && !["ember", "glow", "rim"].includes(m[1])) DOWN[i] = IDX[`${m[1]}${m[2] - 1}`]; }

/* ---------- what each place is made of ---------- */

// Patches with a ragged, grassy edge: the light ones hang down in teeth.
const turf = (ramp, base, big, salt) => (x, y) => {
  const tooth = (grain(x >> 1, Math.floor(y / 9), salt + 3) * 4) | 0;
  const v = fog(x / big, (y + tooth) / (big * 0.72), salt);
  let q = v > 0.6 ? base + 1 : v < 0.36 ? base - 1 : base;
  const n = near(x, y, 13, salt + 6); // a blade or two, now and then
  if (n.id > 0.62) { const a = Math.round(n.dx * 13); const b = Math.round(n.dy * 13); if ((a === 0 && b > -3 && b < 1) || (a === 2 && b > -2 && b < 1) || (a === -2 && b > -1 && b < 1)) q += 1; else if (b === 1 && a > -3 && a < 3) q -= 1; }
  return R[ramp][Math.max(0, Math.min(4, q))];
};
// Slabs that don't match, a dark join, and a lit top edge on each.
const slabs = (ramp, size, salt, base = 2) => (x, y) => {
  const n = near(x, y * 1.18, size, salt);
  if (n.gap < 0.085) return R[ramp][base - 1];
  const q = n.id > 0.82 ? base + 1 : n.id < 0.16 ? base - 1 : base;
  const lip = near(x - 1, (y - 1) * 1.18, size, salt).gap < 0.085;
  const chip = near(x, y, 5, salt + 4);
  return R[ramp][Math.max(1, Math.min(4, lip ? Math.max(q, base) + 1 : chip.id > 0.93 && chip.d < 0.24 ? q - 1 : q))];
};
const tiles = (ramp, w, h, salt, base = 2) => (x, y) => {
  const r = Math.floor(y / h);
  const bx = x + (r % 2) * (w >> 1);
  const u = ((bx % w) + w) % w;
  const v = ((y % h) + h) % h;
  const id = grain(Math.floor(bx / w), r, salt);
  if (u === 0 || v === 0) return R[ramp][base - 1];
  const q = id > 0.84 ? base + 1 : id < 0.18 ? base - 1 : base;
  if ((v === 1 && u < w - 1) || (u === 1 && v < h - 1)) return R[ramp][Math.min(4, q + 1)];
  const crack = id > 0.44 && id < 0.52 && Math.abs(u - v * 0.8 - w * 0.2 - Math.sin(v) * 1.2) < 0.6;
  return R[ramp][crack ? Math.max(0, q - 1) : q];
};
// Courses of brick seen from the front.
const bricks = (ramp, w, h, salt, base = 2) => (x, y, l = 0) => {
  const r = Math.floor(l / h);
  const bx = x + (r % 2) * (w >> 1);
  const u = ((bx % w) + w) % w;
  const v = l % h;
  if (u === 0 || v === h - 1) return R[ramp][0];
  const id = grain(Math.floor(bx / w), Math.floor(y / 40) * 7 + r, salt);
  const q = id > 0.78 ? base + 1 : id < 0.26 ? base - 1 : base;
  return R[ramp][Math.max(1, Math.min(4, v === 0 ? q + 1 : u === w - 1 ? q - 1 : q))];
};

// top is what covers the ground you can't walk on, face is its front.
// grown: covered in round things (trees, rocks). built: walls with a cap.
const LAND = {
  kingdom: { warp: 1.4, high: 7, floor: turf("floor", 2, 30, 3), path: slabs("trim", 8, 21, 3), pathEdge: 2.2, water: "blue", grown: ["tree", "tree", "bush"], edge: "bush" },
  desert: {
    warp: 3, high: 9, water: "tar", grown: ["rock", "rock", "slab"], edge: "rock",
    floor: (x, y) => { const w = fog(x / 44, y / 30, 5) * 26; const r = Math.sin((y + x * 0.3 + w) / 3.1); const n = grain(Math.floor((x + w) / 9), Math.floor((y + x * 0.3 + w) / 19.4), 6); const v = fog(x / 46 + 9, y / 34, 7); const q = v > 0.62 ? 3 : 2; return R.floor[r > 0.86 && n > 0.45 ? q + 1 : r < -0.93 && n > 0.62 ? q - 1 : q]; },
    path: (x, y) => { const n = near(x, y, 6, 9); return R.trim[n.id > 0.8 && n.d < 0.3 ? 4 : fog(x / 9, y / 7, 9) > 0.56 ? 3 : 2]; }, pathEdge: 3.5,
  },
  seaside: {
    warp: 2.6, high: 9, water: "sea", grown: ["rock", "rock", "slab"], edge: "rock",
    floor: (x, y) => { const v = fog(x / 38, y / 26, 5); const a = Math.floor(y / 6); const u = x + a * 13 + Math.floor(grain(a, 1, 8) * 9); const curl = Math.round(Math.abs(((u % 17) + 17) % 17 - 8) / 4); const id = grain(Math.floor(u / 17), a, 6); const q = v > 0.6 ? 4 : 3; return R.floor[id > 0.72 && y % 6 === curl + 1 && ((u % 17) + 17) % 17 > 3 ? q - 1 : q]; },
    path: (x, y) => { const b = Math.floor(y / 5); const v = ((y % 5) + 5) % 5; if (v === 0) return R.trim[0]; const e = (x + b * 9) % 23; if (e === 0) return R.trim[0]; const q = grain(b, Math.floor((x + b * 9) / 23), 62) > 0.6 ? 3 : 2; return R.trim[v === 1 ? q + 1 : e === 2 && v === 3 ? 1 : q]; }, pathEdge: 0, plank: true,
  },
  forest: { warp: 3, high: 9, floor: turf("floor", 2, 26, 5), path: (x, y) => { const n = near(x, y, 7, 9); return R.trim[n.id > 0.78 && n.d < 0.32 ? 3 : fog(x / 8, y / 6, 9) > 0.6 ? 3 : 2]; }, pathEdge: 4, water: "bog", grown: ["pine", "tree", "tree"], edge: "tree" },
  field: {
    warp: 1.6, high: 7, water: "blue", grown: ["bush", "tree", "bush"], edge: "bush",
    floor: (x, y) => { const v = fog(x / 34, y / 20, 5); const b = Math.floor(y / 5); const e = grain(Math.floor((x + b * 5) / 3), b, 8); const q = v > 0.6 ? 3 : v < 0.36 ? 1 : 2; const l = ((y % 5) + 5) % 5; return R.floor[e > 0.86 && l < 4 && (x + b * 5) % 3 === l % 2 ? q + 1 : e < 0.1 && l > 3 ? Math.max(1, q - 1) : q]; },
    path: (x, y) => { const n = near(x, y, 7, 9); return R.trim[n.id > 0.8 && n.d < 0.3 ? 4 : fog(x / 9, y / 7, 9) > 0.58 ? 3 : 2]; }, pathEdge: 2.6,
  },
  halls: {
    warp: 0, high: 16, built: true, water: "pit", path: null, carpet: "soft",
    floor: (x, y) => { const row = Math.floor(y / 5); const u = (x + row * 11 + Math.floor(grain(row, 3, 81) * 9)) % 26; const v = ((y % 5) + 5) % 5; if (v === 4 || u === 0) return R.floor[1]; const q = grain(Math.floor((x + row * 11 + Math.floor(grain(row, 3, 81) * 9)) / 26), row, 82); const b = q > 0.72 ? 3 : 2; return R.floor[v === 0 ? b + 1 : q < 0.2 && v === 2 && u > 6 && u < 16 ? b - 1 : b]; },
    face: (x, y, l, h) => { if (l > h - 7) { const v = l - (h - 6); if (v < 0) return R.trim[3]; if (v === 0) return R.trim[1]; const u = x % 11; return u === 0 ? R.bark[0] : u === 1 || v === 1 ? R.bark[3] : u === 10 || v === 5 ? R.bark[1] : R.bark[2]; } return bricks("wall", 12, 5, 83)(x, y, l); },
  },
  cellars: { warp: 0, high: 16, built: true, water: "drain", path: null, floor: slabs("floor", 13, 91), face: (x, y, l) => { const c = bricks("wall", 13, 5, 97)(x, y, l); const m = fog(x / 8, l / 5, 96); return m > 0.64 && l > 5 ? R.moss[m > 0.72 ? 3 : 2] : c; } },
  tower: {
    warp: 0, high: 16, built: true, water: "sky", path: null, carpet: "soft",
    floor: (x, y) => { const tx = Math.floor(x / 16); const ty = Math.floor(y / 16); const u = x % 16; const v = y % 16; const odd = (tx + ty) % 2; const b = odd ? 2 : 3; if (u === 0 || v === 0) return R.floor[1]; const m = Math.abs(u - 8) + Math.abs(v - 8); if (!odd && grain(tx, ty, 98) > 0.6 && m < 6 && Math.min(Math.abs(u - 8), Math.abs(v - 8)) < 1.5) return R.trim[m < 3 ? 4 : 2]; return R.floor[u === 1 || v === 1 ? Math.min(4, b + 1) : u === 15 || v === 15 ? b - 1 : b]; },
    face: (x, y, l) => { if (l === 8) return R.trim[1]; if (l < 8 && (x + (l > 4 ? 6 : 0)) % 13 === 0 && l % 3 === 1) return R.trim[3]; return bricks("wall", 14, 7, 86)(x, y, l); },
  },
};

// Bright, flat, with a pale line where it meets the side and flecks on top.
const flecks = (ramp, base, x, y, e) => {
  const row = Math.floor(y / 5);
  const u = x + row * 11 + Math.floor(fog(x / 14, y / 9, 14) * 6);
  const on = grain(Math.floor(u / 12), row, 15);
  const v = ((y % 5) + 5) % 5;
  const w = ((u % 12) + 12) % 12;
  if (on > 0.62 && v === 2 && w > 2 && w < 4 + on * 6) return R[ramp][Math.min(4, base + 2)];
  if (on > 0.62 && v === 3 && w > 4 && w < 3 + on * 6) return R[ramp][base + 1];
  return R[ramp][e < 4 ? base + 1 : fog(x / 20, y / 13, 16) > 0.62 ? base + 1 : base];
};
const WET = {
  blue: (x, y, e) => (e < 1.4 ? R.ice[4] : e < 2.4 ? R.ice[3] : flecks("ice", 1, x, y, e)),
  sea: (x, y, e) => (e < 2 ? R.ice[4] : e < 3.4 ? R.soft[4] : e < 6 ? R.soft[3] : flecks("soft", 2, x, y, e)),
  tar: (x, y, e) => { const s = Math.sin(e * 1.15); return R.floor[e < 1.6 ? 0 : s > 0.4 ? 2 : 1]; },
  bog: (x, y, e) => (e < 1.4 ? R.teal[4] : e < 2.4 ? R.teal[3] : flecks("teal", 1, x, y, e)),
  drain: (x, y, e) => (e < 1.4 ? R.soft[4] : e < 2.4 ? R.soft[3] : flecks("soft", 1, x, y, e)),
  pit: (x, y, e) => (e < 1.4 ? R.trim[1] : e < 4 ? R.floor[0] : IDX.ink),
  sky: (x, y, e) => { if (e < 1.4) return R.trim[1]; const g = grain(x, y, 16); return g > 0.992 ? IDX.glow4 : g > 0.984 ? R.purple[2] : R.shade[fog(x / 18, y / 11, 17) > 0.6 ? 1 : 0]; },
};

/* ---------- trees and rocks, for wherever you can't go ---------- */

// Four sizes of each and a few of every size, drawn once.
const GREENS = { kingdom: ["leaf", "moss"], forest: ["wall", "moss"], field: ["wall", "leaf"] };
const clump = (c, x, y, r, k, n0 = 0) => { // leaves, back to front, lit from the top left
  c.ball(x, y, r * 1.06, r * 0.98, k, { lit: 1.0, dim: 0.5 });
  const spots = [[-0.5, 0.34, 0.5], [0.46, 0.36, 0.5], [0.02, 0.5, 0.52], [0.52, -0.14, 0.48], [-0.56, -0.12, 0.5], [0.12, 0.02, 0.5], [0.24, -0.5, 0.46], [-0.26, -0.48, 0.52]];
  for (const [i, [a, b, q]] of spots.entries()) { const j = (grain(i, n0, 133) - 0.5) * 0.16; c.ball(x + (a + j) * r, y + (b + j) * r, q * r * 1.08, q * r * 0.94, k, { line: false, lit: 0.62 + b * 0.24 + a * 0.12, dim: 0.42 }); c.limb([[x + (a + j - q * 0.8) * r, y + (b + q * 0.46) * r, r * 0.05], [x + (a + j) * r, y + (b + q * 0.86) * r, r * 0.05], [x + (a + j + q * 0.8) * r, y + (b + q * 0.4) * r, r * 0.05]], k, { bend: true, line: false, lit: 1.24 }); }
};
function grown(look, kind, size, n) {
  return once(`g${look}${kind}${size}${n}`, () => {
    const k = (GREENS[look] || ["wall", "wall"])[n % 2];
    const r = [12, 18, 26, 34][size];
    const W = Math.ceil(((r * 2.6 + 8) * SC));
    const c = new Cel(W, Math.ceil((r * (kind === "pine" ? 4.4 : 3.2) + 10) * SC), Math.round(W / 2), Math.ceil((r * (kind === "pine" ? 4.4 : 3.2) + 10) * SC) - 1, SC, "warm");
    if (kind === "tree") { c.limb([[0, 0, r * 0.26], [0, -r * 0.9, r * 0.2]], "bark"); clump(c, 0, -r * 1.55, r, k, n); }
    if (kind === "bush") clump(c, 0, -r * 0.86, r, k, n);
    if (kind === "pine") { c.limb([[0, 0, r * 0.22], [0, -r * 0.6, r * 0.2]], "bark"); for (let i = 0; i < 3; i += 1) { const y = -r * (0.5 + i * 0.95); const w = r * (1.1 - i * 0.28); c.shape([[-w, y + r * 0.1], [-w * 0.5, y + r * 0.26], [0, y + r * 0.12], [w * 0.5, y + r * 0.26], [w, y + r * 0.1], [w * 0.36, y - r * 0.8], [0, y - r * 1.4], [-w * 0.36, y - r * 0.8]], k, { ...flat, puff: 0.7 }); } }
    if (kind === "rock") { c.ball(0, -r * 0.8, r * 1.12, r * 0.98, "wall"); c.mark(r * 0.1, -r * 1.6, r * 0.36, -r * 1.0, "wall0"); c.mark(r * 0.36, -r * 1.0, r * 0.2, -r * 0.6, "wall0"); if (n % 3 === 0) c.mark(-r * 0.7, -r * 0.5, -r * 0.2, -r * 0.3, "wall0"); }
    if (kind === "slab") { c.shape([[-r * 1.1, 0], [-r * 1.2, -r * 0.9], [-r * 0.5, -r * 1.7], [r * 0.5, -r * 1.8], [r * 1.15, -r * 0.8], [r * 1.05, 0]], "wall", { ...flat, puff: 0.6 }); c.mark(-r * 0.5, -r * 1.6, -r * 0.1, -r * 0.9, "wall0"); c.mark(-r * 0.1, -r * 0.9, r * 1.0, -r * 0.7, "wall0"); c.mark(-r * 0.1, -r * 0.9, -r * 0.3, 0, "wall0"); }
    return trimmed(c.s);
  });
}
function trimmed(s) {
  let [x0, y0, x1, y1] = [s.w, s.h, 0, 0];
  for (let y = 0; y < s.h; y += 1) for (let x = 0; x < s.w; x += 1) if (s.px[y * s.w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < x0) return s;
  const o = new Surface(x1 - x0 + 1, y1 - y0 + 1);
  o.blit(s, -x0, -y0);
  return o;
}

/* ---------- painting it ---------- */

export const M = 5 * T; // how much of the country round about gets painted

export function paintGround(p, seed) {
  const L = LAND[p.look];
  const W = p.w * T;
  const H = p.h * T;
  const s = new Surface(W + M * 2, H + M * 2);
  s.m = M;
  const salt = hash(`${seed}/${p.id}`) % 997;
  const raw = (x, y) => (p.t[y] && p.t[y][x]) || "#";
  // Ragged edges: ask a little to one side of where you are.
  const jog = (x, y) => (L.warp ? [(fog((x + salt) / 7, y / 7, 101) - 0.5) * 2 * L.warp, (fog(x / 7, (y + salt) / 7, 103) - 0.5) * 2 * L.warp] : [0, 0]);
  const w = s.w;
  const kind = new Uint8Array(w * s.h); // 1 wall, 2 path, 3 wet, 4 in the grass
  for (let y = 0; y < s.h; y += 1) for (let x = 0; x < w; x += 1) {
    const [jx, jy] = jog(x, y);
    const k = raw(Math.floor((x - M + jx) / T), Math.floor((y - M + jy) / T));
    kind[y * w + x] = k === "#" ? 1 : k === ":" || k === "D" ? 2 : k === "~" || k === "%" ? 3 : k === "," ? 4 : 0;
  }
  if (p.type === "roof") return rooftop(p, s, raw);
  // The way you came in, carried on out of the picture.
  if (p.type !== "side") { const [mx] = p.start; for (let y = M + H - T * 1.5; y < s.h; y += 1) for (let x = M + mx * T - 1; x < M + (mx + 1) * T + 1; x += 1) if (y > M + H - T && y < M + H + 4) kind[Math.floor(y) * w + x] = 5; }
  const is = (x, y, k) => x < 0 || y < 0 || x >= w || y >= s.h || kind[y * w + x] === k;
  const edge = (x, y, k, far) => { for (let r = 1; r < far; r += 1) for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (!is(x + dx, y + dy, k)) return r; return far; };
  const hi = L.high;
  const CAP = 7;
  for (let y = 0; y < s.h; y += 1) for (let x = 0; x < w; x += 1) {
    const at = y * w + x;
    const k = kind[at];
    const gx = x - M;
    const gy = y - M;
    const wx = gx + 800;
    const wy = gy + 800;
    let c;
    if (k === 1 && L.built) {
      let l = 0;
      while (l < hi && is(x, y + l + 1, 1)) l += 1;
      if (raw(Math.floor(gx / T), Math.floor(gy / T) + 1) === "D") l = hi + 1;
      if (l < hi) { c = l === 0 ? IDX.ink : l >= hi - 2 ? R.wall[0] : L.face(wx, wy, hi - 1 - l, hi); } else {
        // The cap: a course of lit slabs round the edge, and past it, nothing.
        const e = Math.min(edge(x, y, 1, CAP + 2), !is(x, y + hi + 1, 1) || l > hi ? 1 : [2, 3, 4, 5, 6, 7].find((r) => !is(x, y + hi + r, 1)) || 99);
        const joint = (wx + (Math.floor(wy / 16) % 2) * 5) % 11 === 0 || wy % 11 === 0;
        c = e > CAP ? (e === CAP + 1 ? R.wall[0] : IDX.ink) : e === 1 ? R.wall[4] : e === CAP ? R.wall[1] : joint ? R.wall[1] : grain(Math.floor(wx / 11), Math.floor(wy / 11), 88) > 0.72 ? R.wall[2] : R.wall[3];
      }
    } else if (k === 1) c = !is(x, y + 1, 1) || !is(x, y - 1, 1) || !is(x - 1, y, 1) || !is(x + 1, y, 1) ? IDX.ink : (L.edge === "rock" ? R.wall : R.moss)[L.edge === "rock" ? 1 : 0];
    else if (k === 2 || k === 5) {
      const e = L.pathEdge ? Math.min(edge(x, y, 2, 4), 4) : 4;
      const rag = L.pathEdge && k === 2 ? e + grain(wx >> 1, wy >> 1, 105) * 2 : 9;
      if (L.path) c = L.plank && !is(x - 1, y, 2) && k === 2 ? R.trim[0] : rag < L.pathEdge ? L.floor(wx, wy) : L.path(wx, wy);
      else c = k === 2 && L.carpet ? carpet(L.carpet, gx, gy, edge(x, y, 2, 6)) : L.floor(wx, wy);
      if (k === 5) { const n = Math.floor((gy - H + T) / 5); for (let q = 0; q < n; q += 1) c = DOWN[c] || c; if (n > 2) c = IDX.ink; }
    } else if (k === 3) c = WET[L.water](wx, wy, edge(x, y, 3, 9));
    else c = L.floor(wx, wy);
    s.px[at] = c;
  }
  // No cell on its own: it joins whoever's round it.
  for (let y = 1; y < s.h - 1; y += 1) for (let x = 1; x < w - 1; x += 1) {
    const at = y * w + x;
    if (kind[at] !== 0 && kind[at] !== 4) continue;
    const c = s.px[at];
    const [a, b, d, e] = [s.px[at - 1], s.px[at + 1], s.px[at - w], s.px[at + w]];
    if (c !== a && c !== b && c !== d && c !== e && kind[at - 1] !== 1 && kind[at + 1] !== 1) s.px[at] = a === b ? a : d;
  }
  // Shadows, thrown down and to the right, in one solid piece.
  const old = s.px.slice();
  const long = L.built ? 8 : 6;
  for (let y = 0; y < s.h; y += 1) for (let x = 0; x < w; x += 1) {
    const at = y * w + x;
    if (kind[at] === 1) continue;
    let sh = 0;
    for (let r = 1; r <= long && !sh; r += 1) if (is(x, y - r, 1) || (r < long - 1 && is(x - r, y, 1)) || is(x - r, y - r, 1)) sh = 1;
    if (sh) s.px[at] = DOWN[old[at]] || old[at];
  }
  dress(p, s, raw, mulberry32(salt + 7));
  if (!L.built) grow(p, s, L, raw, salt);
  // Further off it's too dark to tell.
  for (let y = 0; y < s.h; y += 1) for (let x = 0; x < w; x += 1) {
    const far = Math.max(M - 14 - x, x - (M + W + 13), M - 14 - y, y - (M + H + 9)) + (fog(x / 9, y / 9, 107) - 0.5) * 10;
    for (let n = 0; n < 4; n += 1) if (far > n * 14) s.px[y * w + x] = n === 3 ? IDX.ink : DOWN[s.px[y * w + x]] || s.px[y * w + x];
  }
  return s;
}

// Fill everywhere you can't walk with whatever grows there, furthest first.
function grow(p, s, L, raw, salt) {
  const wall = (x, y) => raw(Math.floor((x - M) / T), Math.floor((y - M) / T)) === "#";
  const list = [];
  const [gx, gy] = [10, 8];
  for (let y = 0; y < s.h + 24; y += gy) for (let x = -6; x < s.w + 6; x += gx) {
    const i = Math.floor(x / gx);
    const j = Math.floor(y / gy);
    const px = Math.round(x + (j % 2) * (gx / 2) + (grain(i, j, salt) - 0.5) * 5);
    const py = Math.round(y + (grain(i, j, salt + 1) - 0.5) * 4);
    if (!wall(px, py - 2)) continue;
    // As big as there's room for, and never over a tile somebody needs.
    for (let z = 3; z >= 0; z -= 1) {
      const half = [4, 6, 9, 12][z];
      const tall = [9, 15, 24, 34][z];
      const lap = 5; // how far a top may lean over the ground behind
      if (z === 0 ? !wall(px, py - tall + 7) || !wall(px - 2, py - 2) || !wall(px + 2, py - 2) : !wall(px - half, py - 2) || !wall(px + half, py - 2) || !wall(px, py - tall + lap) || !wall(px - half + 3, py - tall + lap + 4) || !wall(px + half - 3, py - tall + lap + 4)) continue;
      if (z === 3 && grain(i, j, salt + 2) > 0.5) continue;
      const kinds = z === 0 ? [L.edge === "tree" ? "bush" : L.edge] : L.grown;
      const kind = z === 1 && L.edge !== "rock" ? "bush" : kinds[Math.floor(grain(i, j, salt + 3) * kinds.length)];
      list.push([py, px, grown(p.look, kind, z, Math.floor(grain(i, j, salt + 4) * 6))]);
      break;
    }
  }
  list.sort((a, b) => a[0] - b[0]);
  for (const [y, x, q] of list) s.blit(q, x - (q.w >> 1), y - q.h + 1, grain(x, y, 9) > 0.5 && L.edge === "x");
}

function carpet(ramp, x, y, e) {
  if (e < 2) return R.trim[1];
  if (e < 3) return R.trim[3];
  if (e < 4) return R[ramp][1];
  const u = ((x % 16) + 16) % 16;
  const v = ((y % 16) + 16) % 16;
  const d = Math.abs(u - 8) + Math.abs(v - 8);
  return d === 6 ? R.trim[2] : d < 2 ? R.trim[3] : R[ramp][d < 6 ? 2 : v % 8 === 0 ? 1 : 2];
}

const dots = (s, x, y, list) => { for (const [dx, dy, k] of list) s.set(x + dx, y + dy, k); };
// Small things on the ground that nobody trips over.
const BITS = {
  kingdom: [(s, x, y, r) => { const k = ["red", "gold", "blue", "pink"][Math.floor(r() * 4)]; for (let i = 0; i < 3; i += 1) { const a = x + Math.floor(r() * 9); const b = y + Math.floor(r() * 8); dots(s, a, b, [[0, 0, `${k}3`], [1, 0, `${k}2`], [0, 1, `${k}2`], [1, 1, "gold4"], [0, 2, "leaf1"], [1, 3, "leaf1"]]); } }, tuft],
  desert: [(s, x, y) => dots(s, x, y, [[0, 1, "bone2"], [1, 0, "bone3"], [2, 0, "bone4"], [3, 0, "bone3"], [4, 1, "bone2"], [1, 1, "ink"], [2, 1, "bone3"], [3, 1, "ink"], [2, 2, "bone2"], [1, 3, "bone2"], [3, 3, "bone2"]]), (s, x, y, r) => { for (let i = 0; i < 4; i += 1) { const a = x + Math.floor(r() * 10); const b = y + Math.floor(r() * 9); dots(s, a, b, [[0, 0, "wall3"], [1, 0, "wall2"], [0, 1, "wall1"], [1, 1, "wall0"]]); } }, (s, x, y) => { for (const [a, b] of [[0, 4], [2, 1], [5, 0], [8, 2], [4, 4]]) { s.line(x + 4, y + 7, x + a, y + b, "moss1"); s.set(x + a, y + b, "moss3"); } }],
  seaside: [(s, x, y) => dots(s, x, y, [[1, 0, "pink3"], [2, 0, "pink4"], [3, 0, "pink3"], [0, 1, "pink3"], [1, 1, "pink2"], [2, 1, "pink3"], [3, 1, "pink2"], [4, 1, "pink3"], [1, 2, "pink2"], [2, 2, "pink1"], [3, 2, "pink1"]]), (s, x, y) => { for (let i = 0; i < 9; i += 1) s.set(x + i, y + Math.round(Math.sin(i) * 1.4) + 2, i % 3 ? "moss2" : "moss3"); }, (s, x, y) => dots(s, x, y, [[2, 0, "orange3"], [2, 1, "orange2"], [0, 2, "orange2"], [1, 2, "orange3"], [2, 2, "orange4"], [3, 2, "orange2"], [4, 2, "orange2"], [1, 3, "orange2"], [3, 3, "orange1"], [1, 4, "orange1"], [3, 4, "orange1"]])],
  forest: [(s, x, y, r) => { for (let i = 0; i < 3; i += 1) { const a = x + 1 + i * 4; const b = y + Math.floor(r() * 5); dots(s, a, b, [[0, 0, "soft3"], [1, 0, "soft4"], [2, 0, "soft2"], [1, 1, "bone2"], [1, 2, "bone1"]]); } }, tuft, (s, x, y, r) => { for (let i = 0; i < 6; i += 1) s.set(x + Math.floor(r() * 13), y + Math.floor(r() * 12), ["orange2", "orange1", "red1", "gold2"][i % 4]); }],
  field: [tuft, (s, x, y, r) => { for (let i = 0; i < 2; i += 1) { const a = x + Math.floor(r() * 8); const b = y + Math.floor(r() * 6); dots(s, a, b, [[0, 0, "red2"], [1, 0, "red3"], [2, 0, "red2"], [0, 1, "red1"], [1, 1, "ink"], [2, 1, "red1"], [1, 2, "wall2"], [1, 3, "wall1"]]); } }],
  halls: [], cellars: [(s, x, y) => dots(s, x, y, [[0, 1, "bone2"], [1, 1, "bone3"], [2, 1, "bone2"], [3, 1, "bone3"], [0, 0, "bone3"], [3, 2, "bone2"]]), (s, x, y) => { s.line(x + 2, y + 1, x + 6, y + 5, "floor0"); s.line(x + 6, y + 5, x + 5, y + 10, "floor0"); s.line(x + 6, y + 5, x + 10, y + 7, "floor0"); }], tower: [(s, x, y) => { s.line(x + 2, y + 1, x + 6, y + 6, "floor0"); s.line(x + 6, y + 6, x + 4, y + 10, "floor0"); }],
};
function tuft(s, x, y, r) { for (let i = 0; i < 2; i += 1) { const a = x + Math.floor(r() * 9); const b = y + Math.floor(r() * 8); dots(s, a, b, [[0, 0, "floor4"], [0, 1, "floor3"], [1, 2, "floor1"], [2, -1, "floor4"], [2, 0, "floor3"], [2, 1, "floor3"], [2, 2, "floor1"], [4, 0, "floor4"], [4, 1, "floor3"], [3, 2, "floor1"]]); } }

function dress(p, s, raw, rng) {
  const A = p.look;
  for (let ty = 0; ty < p.h; ty += 1) for (let tx = 0; tx < p.w; tx += 1) {
    const k = raw(tx, ty);
    const x = M + tx * T;
    const y = M + ty * T;
    if (k === "." && BITS[A].length && rng() < (p.indoor ? 0.12 : 0.26)) rng.pick(BITS[A])(s, x + 1 + rng.int(3), y + 2 + rng.int(3), rng);
    if (k === "," ) { const c = cover(A, (tx * 7 + ty * 3) % 3); s.blit(c, x - 2, y - 6, (tx + ty) % 2 === 1); s.blit(c, x - 2, y, (tx + ty) % 2 === 0); }
    if (k === "%") s.blit(planks(), x, y);
    if (k === "#" && p.indoor && raw(tx, ty + 1) !== "#" && raw(tx, ty + 1) !== "D" && ty + 1 < p.h) hang(A, s, x, y, tx, ty, rng);
    if (k === "~" && A === "kingdom" || k === "~" && A === "forest" || k === "~" && A === "field") if (rng() < 0.28) { const a = x + 5 + rng.int(4); const b = y + 7 + rng.int(4); s.oval(a, b, 4, 2, "leaf1"); s.oval(a, b, 3, 1.4, "leaf2"); s.set(a - 1, b - 1, "leaf3"); if (rng() < 0.5) dots(s, a, b - 2, [[0, 0, "pink3"], [1, 0, "pink4"], [1, 1, "pink2"], [0, 1, "pink4"]]); }
  }
}

// Boards somebody laid across, not recently. They go once.
const planks = () => once("planks", () => { const s = new Surface(T, T); for (let i = 0; i < 4; i += 1) { const y = i * 4; const x0 = Math.floor(grain(i, 1, 141) * 3); const x1 = T - Math.floor(grain(i, 2, 141) * 3); for (let x = x0; x < x1; x += 1) { s.set(x, y, "bark3"); s.set(x, y + 1, step(R.bark, 0.5 + (grain(x, i, 142) - 0.5) * 0.4, x, y)); s.set(x, y + 2, "bark1"); } s.set(3, y + 1, "ink"); s.set(12, y + 1, "ink"); } s.line(7, 1, 9, 6, "ink"); s.line(9, 6, 6, 13, "ink"); return s; });
// What's there after they've gone.
export const hole = (look) => once(`hole${look}`, () => { const s = new Surface(T, T); for (let y = 0; y < T; y += 1) for (let x = 0; x < T; x += 1) s.px[y * T + x] = WET[LAND[look].water](x + 800, y + 800, 9); s.rect(2, 3, 5, 2, "bark1"); s.rect(9, 10, 5, 1, "bark2"); return s; });

// What's on the walls indoors.
function hang(A, s, x, y, tx, ty, rng) {
  const r = grain(tx, ty, 111);
  if (A === "halls" && r > 0.66) { // somebody's grandfather
    s.rect(x + 2, y + 1, 11, 9, "gold1"); s.rect(x + 2, y + 1, 11, 1, "gold3"); s.rect(x + 3, y + 2, 9, 7, "shade1"); s.oval(x + 7, y + 5, 1.6, 1.8, "tan3"); s.rect(x + 5, y + 7, 5, 2, ["red1", "teal1", "purple1"][rng.int(3)]); s.set(x + 6, y + 5, "ink"); s.set(x + 8, y + 5, "ink"); s.rect(x + 5, y + 3, 5, 1, "bone2");
  } else if (A === "halls" && r > 0.44) { s.rect(x + 4, y - 2, 8, 12, "soft1"); s.rect(x + 5, y - 2, 6, 11, "soft2"); for (let i = 0; i < 4; i += 1) s.rect(x + 4 + i, y + 9 + i, 8 - i * 2, 1, "soft1"); s.rect(x + 3, y - 3, 10, 1, "gold3"); s.rect(x + 7, y + 1, 2, 4, "gold3"); s.rect(x + 6, y + 2, 4, 2, "gold4"); }
  if (A === "cellars" && r > 0.72) { const a = x + 3 + rng.int(8); for (let i = 0; i < 13; i += 1) s.set(a + (i > 6 ? 1 : 0), y + i + 1, i % 4 ? "soft2" : "soft4"); s.rect(a - 1, y + 14, 5, 2, "soft3"); s.oval(a, y + 1, 2.4, 1.4, "ink"); } else if (A === "cellars" && r > 0.52) { s.rect(x + 4, y + 3, 8, 7, "ink"); for (const i of [5, 7, 9]) s.rect(x + i, y + 3, 1, 7, "steel1"); s.rect(x + 3, y + 2, 10, 1, "wall3"); if (r > 0.6) { s.set(x + 6, y + 6, "ember3"); s.set(x + 8, y + 6, "ember3"); } } else if (A === "cellars" && r < 0.1) { for (let i = 0; i < 9; i += 1) { s.set(x + i, y, "bone1"); s.set(x, y + i, "bone1"); if (i < 6) { s.set(x + i, y + 5 - i, "bone1"); s.set(x + i, y + i, "bone0"); } } }
  if (A === "tower" && r > 0.5) { s.rect(x + 3, y - 4, 10, 15, "trim1"); s.rect(x + 4, y - 3, 8, 13, "blue0"); s.rect(x + 5, y - 5, 6, 1, "trim2"); s.rect(x + 7, y - 4, 1, 14, "trim2"); s.rect(x + 4, y + 2, 8, 1, "trim2"); for (let i = 0; i < 5; i += 1) s.set(x + 4 + rng.int(8), y - 3 + rng.int(13), i % 2 ? "glow4" : "blue3"); s.rect(x + 2, y + 11, 12, 1, "trim3"); }
}

// The top of the tower: stone in the middle, and a very long way down.
function rooftop(p, s, raw) {
  const L = LAND.tower;
  for (let y = 0; y < s.h; y += 1) for (let x = 0; x < s.w; x += 1) {
    const g = grain(x, y, 61);
    const c = fog(x / 40, y / 13, 62);
    s.px[y * s.w + x] = g > 0.996 ? IDX.glow4 : g > 0.99 ? R.purple[2] : step(R.shade, 0.1 + (y / s.h) * 0.42 + (c > 0.6 ? (c - 0.6) * 1.2 : 0), x, y);
  }
  const open = (x, y) => raw(x, y) !== "#";
  for (let ty = 0; ty < p.h; ty += 1) for (let tx = 0; tx < p.w; tx += 1) {
    const x0 = M + tx * T;
    const y0 = M + ty * T;
    if (open(tx, ty)) for (let y = 0; y < T; y += 1) for (let x = 0; x < T; x += 1) s.set(x0 + x, y0 + y, L.floor(x0 + x, y0 + y));
  }
  for (let ty = 0; ty < p.h; ty += 1) for (let tx = 0; tx < p.w; tx += 1) {
    if (open(tx, ty)) continue;
    const x0 = M + tx * T;
    const y0 = M + ty * T;
    const merlon = (x, y, w, h) => { s.rect(x, y, w, h, "trim2"); s.rect(x, y, w, 1, "trim4"); s.rect(x, y, 1, h, "trim3"); s.rect(x + w - 1, y, 1, h, "trim1"); s.rect(x, y + h - 1, w, 1, "trim0"); };
    if (open(tx, ty + 1) && ty + 1 < p.h) { merlon(x0, y0 + 7, T, 9); merlon(x0 + 1, y0, 6, 9); merlon(x0 + 9, y0, 6, 9); } else if (ty > 0 && open(tx, ty - 1)) { merlon(x0, y0, T, 6); for (let y = 6; y < 40; y += 1) for (let x = 0; x < T; x += 1) if (y < 34) s.set(x0 + x, y0 + y, bricks("wall", 11, 5, 97)(x0 + x, y0, y)); }
    if (tx > 0 && open(tx - 1, ty)) merlon(x0, y0, 6, T);
    if (tx + 1 < p.w && open(tx + 1, ty)) merlon(x0 + 10, y0, 6, T);
  }
  return s;
}

/* ---------- things that stand about ---------- */

const made = new Map();
const once = (key, fn) => { if (!made.has(key)) made.set(key, fn()); return made.get(key); };
const SC = 0.4; // 40 to a tile
// A piece of furniture w by h in tiles, standing on 0,0.
export function piece(w, h, fn, mode = "warm") {
  const c = new Cel(Math.ceil(w * T), Math.ceil(h * T), Math.round((w * T) / 2), Math.ceil(h * T) - 1, SC, mode);
  fn(c);
  c.s.ox = Math.round((w * T) / 2);
  return c.s;
}
const flat = { curve: false };
const box = (c, x0, y0, x1, y1, k, more = {}) => c.shape([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], k, { ...flat, puff: 0.5, ...more });
// A heap of leaves: small heaps on a big one, the back ones first.
const bush = (c, x, y, r, k = "leaf") => {
  c.ball(x, y, r * 1.2, r * 0.95, k);
  const n = Math.max(6, Math.round(r / 2));
  const list = Array.from({ length: n }, (_, i) => { const a = i * 2.4; const q = Math.sqrt((i + 0.6) / n); return [x + Math.cos(a) * q * r * 0.95, y + Math.sin(a) * q * r * 0.72, r * (0.34 + grain(i, n, 131) * 0.12)]; }).sort((a, b) => b[1] - a[1]);
  for (const [a, b, q] of list) c.ball(a, b, q * 1.15, q, k, { line: false, lit: 0.72, dim: 0.42 });
};

const TALL = {
  kingdom: [
    () => piece(2.2, 3, (c) => { c.limb([[0, 0, 6], [0, -36, 4.6]], "bark"); bush(c, 0, -66, 32); }),
    () => piece(1, 2.3, (c) => { c.shape([[-9, 0], [-6, -6], [6, -6], [9, 0]], "steel"); c.limb([[0, -4, 2.4], [0, -58, 2]], "steel"); c.shape([[-8, -60], [8, -60], [10, -80], [-10, -80]], "ember", { ...flat, lift: 0.9, puff: 0.6 }); c.shape([[-13, -79], [0, -90], [13, -79]], "steel", flat); c.limb([[-9, -59, 2], [9, -59, 2]], "steel"); }),
  ],
  desert: [
    () => piece(1.3, 2.4, (c) => { c.ball(0, -3, 20, 6, "floor"); c.shape([[-13, -2], [-11, -58], [-4, -66], [2, -58], [9, -70], [12, -54], [14, -2]], "wall", { puff: 0.5, curve: false }); for (const y of [-14, -30, -46]) c.mark(-12, y, 12, y + 1, "wall0"); c.mark(-3, -28, 3, -16, "wall0"); c.limb([[-15, -4, 4], [15, -4, 4]], "wall"); }),
    () => piece(2.4, 2.8, (c) => { c.ball(0, -2, 16, 4, "floor"); c.limb([[0, 0, 5.4], [3, -28, 4.4], [-2, -62, 3.6]], "bark", { bend: true }); for (const a of [-2.9, -2.3, -0.9, -0.3, 0.3, 2.8]) { const x = Math.cos(a) * 32; const y = Math.sin(a) * 15; c.shape([[-2, -66], [x * 0.5, -78 + y * 0.6], [x, -60 + y], [x * 0.55, -68 + y * 0.6]], "leaf", { puff: 0.5 }); } c.ball(2, -60, 4, 4, "orange"); c.ball(-5, -59, 3.6, 3.6, "orange"); }),
    () => piece(1.8, 1.9, (c) => { for (const x of [-18, -4, 10]) c.limb([[x, 2, 3.4], [x - 6, -34, 3], [x + 8, -62 + Math.abs(x), 1.6]], "bone", { bend: true }); c.ball(0, 0, 32, 6, "floor"); }),
  ],
  seaside: [
    () => piece(1.4, 3, (c) => { c.limb([[0, 0, 4], [0, -100, 2.6]], "bark"); c.limb([[-17, -84, 2], [17, -80, 2]], "bark"); c.shape([[-15, -82], [14, -79], [10, -34], [2, -44], [-6, -30], [-13, -40]], "paper", { puff: 0.4 }); c.mark(-10, -60, 8, -58, "paper1"); c.ball(0, -2, 13, 5, "floor"); }),
    () => piece(1.4, 2, (c) => { c.shape([[-20, 0], [-17, -30], [-8, -62], [4, -70], [11, -48], [17, -26], [20, 0]], "wall", { puff: 0.4 }); c.mark(-4, -58, 2, -30, "wall0"); c.mark(2, -30, -4, -6, "wall0"); c.limb([[-19, -4, 5], [0, -2, 6], [18, -4, 5]], "moss"); }),
  ],
  forest: [
    () => piece(3, 3.9, (c) => { c.shape([[-16, 2], [-9, -12], [-8, -56], [8, -56], [9, -14], [18, 2], [6, -3], [-3, 1]], "bark", { puff: 0.5 }); c.ball(-1, -30, 4, 6, "bark", { lit: 2, dim: 2 }); bush(c, 6, -76, 36, "wall"); bush(c, -22, -84, 25, "wall"); bush(c, 4, -112, 26, "wall"); }, "warm"),
    () => piece(2.2, 3, (c) => { c.shape([[-13, 2], [-7, -14], [-9, -48], [-26, -80], [-12, -66], [-3, -94], [2, -64], [22, -90], [9, -48], [9, -12], [16, 2]], "bark", { puff: 0.5 }); for (const d of [-1, 1]) c.eye(d * 3.6, -32, 5, 6, { iris: "gold", side: d, mad: 0.6, glow: true }); c.ball(9, -56, 7, 4, "moss"); }, true),
    () => piece(1.9, 2.4, (c) => { c.shape([[-6, 0], [-5, -34], [5, -34], [7, 0]], "bone", { puff: 0.5 }); c.shape([[-32, -36], [-24, -62], [0, -76], [24, -62], [32, -36], [14, -30], [-14, -30]], "soft", { puff: 0.5 }); for (const [x, y, r] of [[-14, -54, 5], [4, -64, 6], [17, -48, 4]]) c.ball(x, y, r, r * 0.8, "bone"); }),
  ],
  field: [
    () => piece(1.9, 1.9, (c) => { c.shape([[-31, 0], [-30, -30], [-18, -56], [0, -68], [18, -56], [30, -30], [31, 0]], "gold", { puff: 0.4 }); for (let i = 0; i < 9; i += 1) c.mark(-24 + i * 6, -6 - (i % 3) * 8, -20 + i * 5, -22 - (i % 4) * 8, i % 2 ? "gold1" : "gold4"); c.limb([[4, -60, 1.6], [16, -78, 1.4]], "bark"); }),
    () => piece(1.4, 2.6, (c) => { c.limb([[0, 0, 5], [0, -14, 5]], "bark"); c.ball(0, -30, 20, 18, "wall"); c.ball(0, -58, 14, 13, "wall"); c.shape([[-7, -66], [0, -92], [7, -66]], "wall", { puff: 0.5 }); }),
    () => piece(2.6, 3.3, (c) => { c.shape([[-10, 1], [-6, -14], [-7, -50], [7, -50], [7, -14], [12, 1]], "bark", { puff: 0.5 }); bush(c, 0, -80, 38, "orange"); }),
  ],
  halls: [
    () => piece(1.1, 2.1, (c) => { box(c, -17, -8, 17, 0, "trim"); c.limb([[-6, -10, 5], [-6, -26, 5]], "steel"); c.limb([[6, -10, 5], [6, -26, 5]], "steel"); c.shape([[-13, -50], [13, -50], [10, -26], [-10, -26]], "steel", { puff: 0.6 }); for (const d of [-1, 1]) { c.ball(d * 13, -48, 6, 6, "steel"); c.limb([[d * 14, -44, 4], [d * 13, -30, 4]], "steel"); } c.ball(0, -62, 9, 10, "steel"); c.mark(-6, -61, 6, -61, "ink"); c.mark(0, -58, 0, -54, "ink"); c.limb([[0, -72, 2], [7, -80, 3.4], [14, -74, 2]], "soft", { bend: true }); c.limb([[16, -2, 1.6], [16, -64, 1.6]], "bark"); c.shape([[12, -62], [16, -78], [20, -62]], "steel", flat); }, true),
    () => piece(1.1, 2.4, (c) => { box(c, -17, -9, 17, 0, "stone"); box(c, -11, -82, 11, -8, "stone", { puff: 0.9 }); for (const x of [-6, 0, 6]) c.mark(x, -78, x, -12, "stone1"); box(c, -17, -90, 17, -80, "stone"); c.limb([[-12, -44, 2.4], [0, -40, 2.4], [12, -44, 2.4]], "soft", { bend: true }); }),
  ],
  cellars: [
    () => piece(1.2, 2.1, (c) => { for (const [y, k] of [[-38, 0], [0, 1]]) { c.shape([[-14, y], [-18, y - 18], [-14, y - 38], [14, y - 38], [18, y - 18], [14, y]], "bark", { puff: 0.6, curve: false }); for (const q of [-8, -30]) c.limb([[-16, y + q, 1.8], [16, y + q, 1.8]], "steel"); c.mark(-5, y - 36, -5, y - 2, "bark0"); c.mark(5, y - 36, 5, y - 2, "bark0"); void k; } c.ball(0, -76, 13, 4, "bark"); }),
    () => piece(1.1, 2.3, (c) => { box(c, -16, -84, 16, 0, "wall", { puff: 0.8 }); for (let i = 0; i < 6; i += 1) { c.mark(-15, -12 - i * 13, 15, -12 - i * 13, "wall0"); c.mark(i % 2 ? -5 : 5, -12 - i * 13, i % 2 ? -5 : 5, -24 - i * 13, "wall0"); } c.limb([[-15, -3, 4], [0, -1, 5], [15, -3, 4]], "moss"); }),
  ],
  tower: [
    () => piece(1.1, 2.4, (c) => { box(c, -17, -9, 17, 0, "trim"); box(c, -11, -82, 11, -8, "wall", { puff: 0.9 }); for (const [x, y] of [[-5, -70], [4, -58], [-3, -42], [6, -30], [-6, -20]]) c.px(x, y, "trim4", 1, 1); box(c, -17, -90, 17, -80, "trim"); }),
    () => piece(1.1, 2.1, (c) => { box(c, -19, -80, 19, 0, "bark", { puff: 0.3 }); for (let r = 0; r < 3; r += 1) { box(c, -15, -74 + r * 25, 15, -54 + r * 25, "shade", { ...flat, lit: 2, dim: 2 }); const ks = ["red", "teal", "gold", "purple", "blue", "leaf", "pink"]; for (let i = 0; i < 6; i += 1) { const h = 12 + ((i * 7 + r * 5) % 7); box(c, -15 + i * 5, -54 + r * 25 - h, -10 + i * 5, -54 + r * 25, ks[(i * 3 + r * 2) % 7], { line: false }); } } }),
    () => piece(1.5, 2, (c) => { for (const x of [-15, 0, 15]) c.limb([[0, -34, 2], [x, 0, 2]], "bark"); c.limb([[14, -34, 7], [-18, -62, 9]], "gold"); c.limb([[18, -30, 4], [23, -26, 4]], "steel"); c.ball(-21, -65, 7, 8, "glow"); }),
  ],
};
const LOW = {
  kingdom: [
    () => piece(1.1, 1.3, (c) => { c.shape([[-13, 0], [-16, -20], [16, -20], [13, 0]], "bark", { ...flat, puff: 0.6 }); c.limb([[-15, -16, 1.6], [15, -16, 1.6]], "steel"); bush(c, 0, -26, 14); for (const [x, y, k] of [[-10, -30, "red"], [2, -36, "gold"], [11, -28, "pink"], [-2, -25, "red"]]) c.ball(x, y, 4, 4, k, { line: false }); }),
    () => piece(1, 1, (c) => { box(c, -17, -20, 17, 0, "bark"); c.mark(-15, -10, 15, -10, "bark0"); for (const [x, y] of [[-10, -23], [0, -25], [10, -23], [-5, -20], [6, -20]]) c.ball(x, y, 5.4, 5.4, "red"); }),
  ],
  desert: [
    () => piece(1, 1.2, (c) => { c.shape([[-8, 0], [-16, -16], [-13, -28], [-7, -33], [-9, -39], [9, -39], [7, -33], [13, -28], [16, -16], [8, 0]], "wall", { puff: 0.6 }); c.mark(-14, -20, 14, -20, "soft2"); c.mark(-13, -24, 13, -24, "soft3"); c.ball(0, -39, 7, 2, "wall", { lit: 2, dim: 2 }); }),
    () => piece(1.1, 0.9, (c) => { c.shape([[-19, 0], [-16, -18], [-4, -26], [9, -21], [19, -8], [20, 0]], "wall", { puff: 0.5, curve: false }); c.mark(-3, -24, 2, -10, "wall0"); }),
  ],
  seaside: [
    () => piece(1.1, 1, (c) => { box(c, -18, -22, 18, 0, "bark"); for (const x of [-12, -4, 4, 12]) c.mark(x, -20, x, -2, "bark0"); c.mark(-17, -11, 17, -11, "bark4"); c.limb([[-14, -22, 2], [0, -30, 2], [14, -22, 2]], "paper", { bend: true }); c.ball(12, -4, 5, 4, "orange"); }),
    () => piece(1, 1.1, (c) => { c.shape([[-13, 0], [-16, -17], [-13, -34], [13, -34], [16, -17], [13, 0]], "bark", { puff: 0.6, curve: false }); for (const y of [-8, -26]) c.limb([[-15, y, 1.8], [15, y, 1.8]], "steel"); c.ball(0, -34, 12, 4, "teal"); }),
  ],
  forest: [
    () => piece(1.2, 0.9, (c) => { c.shape([[-19, 1], [-13, -6], [-12, -19], [12, -19], [13, -6], [20, 1]], "bark", { puff: 0.5 }); c.ball(0, -19, 13, 5, "paper"); c.ball(0, -19, 7, 2.6, "paper", { line: false, lit: 2, dim: 0.4 }); c.ball(-13, -4, 6, 4, "moss"); }),
    () => piece(1, 1, (c) => { for (const [x, h, r] of [[-9, 18, 9], [8, 25, 11], [1, 11, 7]]) { c.limb([[x, 0, 2.6], [x, -h, 2.2]], "bone"); c.shape([[x - r, -h], [x - r * 0.6, -h - r * 0.8], [x + r * 0.6, -h - r * 0.8], [x + r, -h]], "glow", { puff: 0.6 }); } }),
  ],
  field: [
    () => piece(1.1, 1, (c) => { for (const [x, y, r] of [[8, -10, 11], [-7, -11, 13]]) { c.ball(x, y, r, r * 0.84, "orange"); c.mark(x - 3, y - r * 0.7, x - 4, y + r * 0.7, "orange1"); c.mark(x + 3, y - r * 0.7, x + 4, y + r * 0.7, "orange1"); c.limb([[x, y - r * 0.8, 2], [x + 3, y - r * 0.8 - 5, 1.6]], "moss"); } }),
    () => piece(1.1, 1, (c) => { box(c, -19, -24, 19, 0, "gold", { puff: 0.6 }); for (const x of [-8, 8]) c.limb([[x, -24, 1.4], [x, 0, 1.4]], "red"); for (let i = 0; i < 6; i += 1) c.mark(-15 + i * 6, -6 - (i % 3) * 6, -11 + i * 6, -7 - (i % 3) * 6, "gold4"); }),
  ],
  halls: [
    () => piece(1.1, 1.2, (c) => { for (const x of [-14, 14]) c.limb([[x, 0, 2.4], [x, -14, 2.4]], "bark"); box(c, -19, -22, 19, -14, "bark"); c.shape([[-19, -28], [19, -28], [19, -18], [-19, -18]], "bone", { ...flat, puff: 0.4 }); c.limb([[7, -28, 3], [7, -34, 1.4], [7, -39, 1.4]], "gold"); c.shape([[4, -39], [7, -48], [10, -39]], "ember", { line: false }); c.ball(-7, -29, 7, 3, "steel"); c.ball(-7, -31, 4, 3, "red"); }),
    () => piece(1, 0.9, (c) => { for (let i = 0; i < 3; i += 1) box(c, -16 + i * 2, -10 - i * 9, 16 - i * 2, -i * 9, ["soft", "teal", "gold"][i], { puff: 0.7 }); }),
  ],
  cellars: [
    () => piece(1.1, 1.1, (c) => { box(c, -18, -30, 18, 0, "bark", { puff: 0.4 }); c.mark(-15, -27, 15, -3, "bark0"); c.mark(15, -27, -15, -3, "bark0"); box(c, -18, -33, 18, -27, "bark"); }),
    () => piece(1.1, 0.9, (c) => { for (const [x, r] of [[-8, 11], [9, 10]]) { c.shape([[x - r, 0], [x - r * 1.05, -r * 0.8], [x - 3, -r * 1.7], [x + 3, -r * 1.7], [x + r * 1.05, -r * 0.8], [x + r, 0]], "paper", { puff: 0.6 }); c.limb([[x - 4, -r * 1.7, 1.4], [x + 4, -r * 1.7, 1.4]], "red"); } }),
  ],
  tower: [
    () => piece(1, 1.4, (c) => { c.shape([[-10, 0], [-3, -8], [3, -8], [10, 0]], "gold"); c.ball(0, -27, 15, 15, "blue"); c.mark(-9, -32, -2, -26, "leaf3"); c.mark(-6, -30, 2, -22, "leaf2"); c.mark(4, -34, 9, -28, "leaf3"); c.limb([[-10, -13, 1.6], [-17, -27, 1.6], [-8, -42, 1.6]], "gold", { bend: true }); }),
    () => piece(1, 0.9, (c) => { for (let i = 0; i < 4; i += 1) box(c, -15 + ((i * 5) % 7), -7 - i * 7, 13 + ((i * 3) % 5), -i * 7, ["purple", "red", "blue", "gold"][i], { puff: 0.7 }); }),
  ],
};
export function prop(look, k, x, y) {
  const set = (k === "o" ? TALL : LOW)[look];
  const n = Math.floor(grain(x, y, 90) * set.length);
  return once(`${k}${look}${n}`, set[n]);
}

// Tall grass, or whatever does for it here. Drawn behind you and then
// again in front, so it closes over your boots.
const BLADES = { kingdom: "leaf", desert: "gold", seaside: "moss", forest: "moss", field: "gold" };
export function cover(look, n = 0) {
  return once(`cover${look}${n}`, () => {
    const s = new Surface(T + 4, T);
    const k = BLADES[look];
    if (k) {
      for (let i = 0; i < 15; i += 1) {
        const x = 1 + ((i * 7 + n * 5) % (T + 2));
        const h = 8 + Math.floor(grain(i, n, 121) * 7);
        const lean = grain(i, n, 122) > 0.5 ? 1 : -1;
        for (let j = 0; j < h; j += 1) { const u = j / h; s.set(x + (u > 0.72 ? lean : 0), T - 1 - j, `${k}${u < 0.25 ? 0 : u < 0.55 ? 1 : u < 0.85 ? (i % 2 ? 2 : 1) : 3}`); }
        if ((look === "field" || look === "desert") && i % 2) { s.set(x + lean, T - 1 - h, `${k}4`); s.set(x + lean, T - h, `${k}4`); s.set(x + lean, T + 1 - h, `${k}3`); }
        if (look === "forest" && i % 5 === 0) s.rect(x, T - 1 - h, 2, 2, "soft3");
        if (look === "kingdom" && i % 6 === 0) s.rect(x, T - 1 - h, 2, 2, "bone3");
      }
    } else if (look === "cellars") {
      for (const [x, w] of [[0, 9], [9, 9]]) { s.oval(x + w / 2, 11, w / 2, 5, "ink"); s.oval(x + w / 2, 11, w / 2 - 1, 4, "bark1"); s.oval(x + w / 2 - 1, 9, w / 2 - 2, 2, "bark2"); s.rect(x + w / 2 - 1, 4, 3, 3, "bark1"); s.rect(x + w / 2 - 1, 5, 3, 1, "paper3"); }
    } else {
      // a curtain
      for (let x = 0; x < T + 4; x += 1) for (let y = 2; y < T - (x % 5 === 2 ? 0 : 1); y += 1) s.set(x, y, `soft${x % 5 === 0 ? 0 : x % 5 === 1 ? 1 : x % 5 === 2 ? 3 : 2}`);
      s.rect(0, 1, T + 4, 2, "trim2"); s.rect(0, 1, T + 4, 1, "trim4"); s.rect(0, T - 3, T + 4, 1, "trim3");
    }
    return s;
  });
}

/* ---------- houses, doors, and things you can use ---------- */

const HOUSE = [["red", "paper"], ["blue", "bone"], ["purple", "paper"], ["leaf", "bone"]];
export const house = (n) => once(`house${n}`, () => piece(3.1, 4.6, (c) => {
  const [roof, plaster] = HOUSE[n % 4];
  box(c, -44, -72, 44, 0, plaster, { puff: 0.24 });
  for (const x of [-42, -14, 14, 42]) c.limb([[x, -70, 2.6], [x, -2, 2.6]], "bark");
  c.limb([[-42, -40, 2.4], [42, -40, 2.4]], "bark"); c.limb([[-40, -8, 2.2], [-16, -38, 2.2]], "bark"); box(c, -45, -8, 45, 1, "stone");
  // the door, and somebody in
  c.shape([[-11, 0], [-11, -26], [0, -34], [11, -26], [11, 0]], "bark", { puff: 0.5 }); c.mark(-4, -28, -4, -2, "bark0"); c.mark(4, -28, 4, -2, "bark0"); c.ball(7, -14, 2, 2, "gold");
  for (const x of [-29, 29]) { box(c, x - 9, -34 + (x > 0 ? 4 : -26), x + 9, -16 + (x > 0 ? 4 : -26), "ember", { lift: 0.8 }); c.mark(x, -34 + (x > 0 ? 4 : -26), x, -16 + (x > 0 ? 4 : -26), "bark0"); }
  c.shape([[-54, -66], [-34, -112], [34, -112], [54, -66], [40, -62], [-40, -62]], roof, { ...flat, puff: 0.3, lift: 0.5 });
  for (let r = 0; r < 4; r += 1) for (let i = 0; i < 9; i += 1) c.mark(-46 + i * 11 + (r % 2) * 5, -72 - r * 11, -41 + i * 11 + (r % 2) * 5, -70 - r * 11, `${roof}0`);
  c.limb([[-35, -112, 3], [35, -112, 3]], roof); box(c, 18, -134, 32, -108, "stone"); box(c, 15, -137, 35, -131, "stone");
  if (n % 4 === 0) { c.limb([[46, -52, 1.6], [58, -52, 1.6]], "steel"); c.ball(56, -43, 7, 5, "gold"); } // a bun
  if (n % 4 === 1) { c.limb([[-46, -52, 1.6], [-58, -52, 1.6]], "steel"); c.shape([[-62, -48], [-50, -48], [-50, -40], [-62, -40]], "steel", flat); }
}));

export const fountain = (t) => once(`fountain${t}`, () => piece(2.4, 2.4, (c) => {
  c.ball(0, -8, 44, 15, "stone"); c.ball(0, -12, 38, 11, "blue", { lit: 0.8 }); c.limb([[0, -10, 7], [0, -40, 5]], "stone"); c.ball(0, -42, 18, 6, "stone"); c.ball(0, -44, 14, 4, "blue"); c.limb([[0, -44, 4], [0, -58, 3]], "stone"); c.shape([[-6, -58], [6, -58], [8, -72], [-8, -72]], "ember", { ...flat, lift: 0.9 }); c.shape([[-10, -71], [0, -80], [10, -71]], "gold", flat);
  for (const d of [-1, 1]) for (let i = 0; i < 5; i += 1) c.px(d * (17 + i * 1.6), -40 + ((i * 7 + t * 9) % 28), "ice3", 1, 2);
}));

export const chest = (open, bad) => once(`chest${open}${bad}`, () => piece(1.2, 1.3, (c) => {
  const [a, b] = bad ? ["shade", "bone"] : ["bark", "gold"];
  if (open) { c.shape([[-17, -20], [-16, -34], [16, -34], [17, -20]], a, { ...flat, puff: 0.4, lift: 0.3 }); box(c, -14, -24, 14, -16, "shade", { lit: 2, dim: 2 }); }
  box(c, -18, -19, 18, 0, a, { puff: 0.4 }); for (const x of [-14, 14]) c.limb([[x, -18, 1.8], [x, -1, 1.8]], b); c.limb([[-17, -18, 1.8], [17, -18, 1.8]], b);
  if (!open) { c.shape([[-18, -18], [-17, -28], [-9, -34], [9, -34], [17, -28], [18, -18]], a, { puff: 0.5 }); for (const x of [-14, 14]) c.limb([[x, -31, 1.8], [x, -19, 1.8]], b); c.limb([[-18, -18, 1.8], [18, -18, 1.8]], b); c.ball(0, -17, 4.6, 5.4, b); c.px(0, -17, "ink", 1, 2); }
  if (bad && !open) for (const d of [-1, 1]) c.eye(d * 7, -26, 5, 5, { iris: "red", side: d, mad: 0.8, glow: true });
}, bad ? true : "warm"));

export const fire = (f) => once(`fire${f}`, () => piece(1.4, 1.8, (c) => {
  for (const [a, b] of [[-15, 12], [15, -12]]) c.limb([[a, -2, 3.6], [b, -9, 3]], "bark");
  for (const x of [-18, -9, 0, 9, 18]) c.ball(x, -1 + Math.abs(x) * -0.08, 5, 3.6, "stone");
  const w = [0, 4, -3, 2][f]; const h = [52, 58, 50, 56][f];
  c.shape([[-12, -8], [-14, -22], [-6 + w, -34], [w, -h], [7 + w, -34], [14, -22], [11, -8]], "ember", { puff: 0.6, lift: 0.5 }); c.shape([[-6, -9], [-7, -18], [w * 0.5, -32], [6, -18], [6, -9]], "ember", { line: false, lift: 1, lit: -1 });
}));

export const torch = (lit, f = 0) => once(`torch${lit}${f}`, () => piece(1, 1.9, (c) => {
  c.shape([[-10, 0], [-5, -8], [5, -8], [10, 0]], "stone"); c.limb([[0, -6, 3.4], [0, -36, 3]], "steel"); c.shape([[-12, -44], [12, -44], [8, -34], [-8, -34]], "steel", { puff: 0.6 });
  if (lit) { const w = [0, 3, -3, 1][f]; c.shape([[-9, -43], [-9, -52], [w, -70 - (f % 2) * 4], [9, -52], [9, -43]], "ember", { puff: 0.6 }); c.ball(0, -48, 4, 5, "ember", { line: false, lift: 1, lit: -1 }); }
}));

export const lever = (on) => once(`lever${on}`, () => piece(1, 1.2, (c) => { c.shape([[-13, 0], [-10, -12], [10, -12], [13, 0]], "stone", { ...flat, puff: 0.6 }); c.limb([[0, -10, 2.4], [on ? 13 : -13, -34, 2]], "steel"); c.ball(on ? 14 : -14, -36, 5, 5, on ? "leaf" : "red"); }));

export const gate = (look, up) => once(`gate${look}${up}`, () => piece(1, 1.6, (c) => {
  if (up) { for (const x of [-14, -5, 5, 14]) c.shape([[x - 2, 0], [x, -5], [x + 2, 0]], "steel", flat); return; }
  for (const x of [-15, -5, 5, 15]) { c.limb([[x, 0, 2.4], [x, -44, 2.4]], "steel"); c.shape([[x - 4, -43], [x, -54], [x + 4, -43]], "steel", flat); } for (const y of [-12, -34]) c.limb([[-19, y, 2], [19, y, 2]], "steel");
}));

// The lamp the whole business is about.
export const lamp = (lit, f = 0) => once(`lamp${lit}${f}`, () => piece(2.4, 3.8, (c) => {
  c.shape([[-32, 0], [-26, -10], [26, -10], [32, 0]], "stone", { ...flat, puff: 0.5 }); c.shape([[-20, -10], [-9, -30], [9, -30], [20, -10]], "gold", { puff: 0.5 }); c.ball(0, -34, 14, 6, "gold");
  c.shape([[-22, -40], [22, -40], [28, -96], [-28, -96]], lit ? "ember" : "shade", { ...flat, puff: 0.5, lift: lit ? 0.7 : 0.3 });
  if (lit) { const w = [0, 4, -4, 2][f]; c.shape([[-12, -44], [-13, -62], [w, -90], [13, -62], [12, -44]], "ember", { line: false, lift: 1, lit: -1 }); } else { c.limb([[0, -42, 2], [2, -52, 1.6]], "shade", { bend: true }); c.mark(-20, -84, -12, -60, "ice3"); c.mark(-17, -88, -11, -72, "ice4"); }
  for (const x of [-25, -9, 9, 25]) c.limb([[x * 0.84, -40, 1.8], [x * 1.1, -96, 1.8]], "gold"); c.shape([[-34, -95], [-14, -118], [0, -122], [14, -118], [34, -95]], "gold", { puff: 0.5 }); c.ball(0, -128, 6, 7, "gold"); c.limb([[-24, -40, 3], [24, -40, 3]], "gold");
}));

export const way = (kind, back) => once(`way${kind}${back}`, () => piece(1.7, 2.6, (c) => {
  if (back || kind === "ladder") { box(c, -16, back ? -3 : -96, 16, back ? 0 : -78, "shade", { lit: 2, dim: 2 }); for (const x of [-9, 9]) c.limb([[x, 0, 2.6], [x, -92, 2.6]], "bark"); for (let y = -8; y > -90; y -= 13) c.limb([[-9, y, 2], [9, y, 2]], "bark"); return; }
  if (kind === "well") { for (const x of [-20, 20]) c.limb([[x, -14, 2.6], [x, -62, 2.6]], "bark"); c.shape([[-32, -60], [0, -86], [32, -60]], "red", { ...flat, puff: 0.4 }); c.limb([[-21, -50, 2], [21, -50, 2]], "bark"); c.limb([[2, -50, 1], [2, -24, 1]], "paper"); c.ball(0, -14, 25, 12, "stone"); c.ball(0, -18, 18, 7, "shade", { lit: 2, dim: 2 }); c.shape([[-25, -14], [25, -14], [22, 0], [-22, 0]], "stone", { ...flat, puff: 0.5 }); for (const x of [-12, 0, 12]) c.mark(x, -12, x, -7, "stone0"); c.mark(-23, -7, 23, -7, "stone0"); return; }
  if (kind === "trapdoor") { box(c, -20, -28, 20, 0, "shade", { lit: 2, dim: 2 }); c.shape([[-20, -26], [20, -26], [24, -52], [-16, -56]], "bark", { ...flat, puff: 0.4 }); for (const y of [-34, -42]) c.mark(-17, y, 21, y + 2, "bark0"); c.ball(4, -48, 4, 4, "steel"); for (const x of [-8, 8]) c.limb([[x, -24, 2], [x, -2, 2]], "bark"); return; }
  const k = kind === "burrow" ? "moss" : "wall"; // a hole in something
  c.shape([[-32, 0], [-30, -30], [-14, -52], [12, -54], [29, -32], [32, 0]], k, { puff: 0.4 }); c.shape([[-16, 1], [-16, -20], [0, -34], [16, -20], [16, 1]], "shade", { lit: 2, dim: 2 }); if (kind === "burrow") for (const [x, y] of [[-22, -34], [18, -44], [24, -16]]) c.ball(x, y, 6, 5, "leaf"); if (kind === "burrow") for (const d of [-1, 1]) c.px(d * 5, -14, "gold4", 1, 1);
}));

// A doorway in the far wall, as wide as a tile, with a sign to say what's
// on the other side.
export const door = (look, shut) => once(`door${look}${shut}`, () => {
  const inside = ["halls", "cellars", "tower"].includes(look);
  return piece(2, 2.3, (c) => {
    const post = { kingdom: "stone", desert: "wall", seaside: "bark", forest: "bark", field: "bark", halls: "trim", cellars: "wall", tower: "trim" }[look];
    if (inside) { c.shape([[-27, 0], [-27, -44], [-17, -60], [17, -60], [27, -44], [27, 0]], post, { ...flat, puff: 0.4 }); if (shut) { c.shape([[-19, 0], [-19, -40], [-10, -51], [10, -51], [19, -40], [19, 0]], "bark", { ...flat, puff: 0.3 }); for (const x of [-10, 0, 10]) c.mark(x, -48, x, -1, "bark0"); for (const y of [-12, -34]) c.limb([[-18, y, 1.8], [18, y, 1.8]], "steel"); c.ball(12, -22, 3, 3, "gold"); } else c.shape([[-19, 1], [-19, -40], [-10, -51], [10, -51], [19, -40], [19, 1]], "shade", { ...flat, lit: 2, dim: 2 }); return; }
    if (look === "forest") { c.limb([[-22, 0, 6], [-25, -40, 5], [-14, -64, 4], [2, -70, 3]], "bark", { bend: true }); c.limb([[22, 0, 6], [26, -36, 5], [16, -62, 4], [-2, -71, 3]], "bark", { bend: true }); bush(c, -18, -64, 10, "moss"); bush(c, 16, -66, 11, "moss"); return; }
    for (const d of [-1, 1]) { c.limb([[d * 22, 0, 5], [d * 22, -58, 5]], post); if (look === "kingdom" || look === "desert") box(c, d * 22 - 9, -62, d * 22 + 9, -54, post); }
    if (look === "seaside") { c.limb([[-28, -58, 3.4], [28, -58, 3.4]], "bark"); c.limb([[-22, -54, 1.4], [0, -44, 1.4], [22, -54, 1.4]], "paper", { bend: true }); c.ball(0, -44, 5, 5, "red"); } else if (look === "field") c.limb([[-29, -58, 4], [29, -58, 4]], "bark"); else c.limb([[-29, -64, 4.6], [0, -72, 5], [29, -64, 4.6]], post, { bend: true });
    if (shut) { for (const y of [-14, -32]) c.limb([[-20, y, 2.6], [20, y, 2.6]], "bark"); c.limb([[-20, -10, 2.2], [20, -36, 2.2]], "bark"); }
  });
});
export { LAND, step, R, fog, near };
void OX; void OY;
