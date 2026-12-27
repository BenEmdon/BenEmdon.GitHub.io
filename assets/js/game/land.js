/*
  The Long Road to Dawnspire: the ground, the woods and the walls, at
  twenty-four dots to a square, the way the owner's room pictures have them.

  A room comes in as a plan (what kind each square is, and what's round it
  if it's indoors) and goes out as one finished picture: nothing in it moves.
  It runs in a worker where there is one (painter.js). Everything is painted
  in numbered colours (tiles.js), so the last thing done to a floor is the
  light: which way it falls, what stands in it, and how it thins out.

  look: what a place is made of. Add a place by adding a line.
*/

import { S, Plate, ink, run, art, arts, step, dith, hash, noise, bricks, slabs, WARM, kin } from "./tiles.js?v=k3";

const c = (q) => ink(q);
// ---- outdoors. a, b: the ground and the paler patches in it. grain: the little marks. path: rim, dark, main, light.
const GRASS = { a: "mead:8", b: "turf:10", lo: "mead:7", hi: "turf:9", tuft: ["mead:5", "turf:8", "turf:11"], line: "mead:4" };
export const LANDS = {
  wick: { ...GRASS, kind: "grass", path: ["clay:7", "clay:8", "clay:10", "clay:11"], mass: "wood", trees: { small: ["green", "light", "deep"], tall: ["green", "light"], bush: ["green", "light"] }, blades: ["mead:3", "mead:5", "turf:7", "turf:9", "turf:11"], decor: ["flower-white", "tuft", "flower-red", "tuft", "flower-gold", "pebbles", "tuft"], water: "pond" },
  forest: { ...GRASS, a: "mead:6", b: "mead:8", lo: "mead:5", hi: "mead:7", tuft: ["mead:3", "mead:5", "turf:8"], line: "mead:2", kind: "grass", path: ["clay:4", "clay:6", "clay:8", "clay:9"], mass: "wood", trees: { small: ["deep", "deep", "green"], tall: ["deep", "deep", "green"], bush: ["deep", "green"], firs: 0.3 }, blades: ["mead:1", "mead:3", "mead:5", "mead:7", "turf:9"], decor: ["tuft", "mushroom", "flower-white", "tuft", "twig", "tuft"], water: "pond" },
  field: { a: "leaf:10", b: "gold:9", lo: "leaf:9", hi: "sand:8", tuft: ["leaf:8", "gold:7", "gold:9"], line: "leaf:7", kind: "grass", path: ["clay:6", "clay:7", "clay:9", "clay:10"], mass: "wood", trees: { small: ["olive", "autumn", "olive"], tall: ["olive", "autumn"], bush: ["olive", "autumn"] }, blades: ["gold:3", "gold:5", "gold:7", "gold:8", "gold:10"], decor: ["tuft", "flower-gold", "tuft", "flower-red", "tuft", "flower-blue"], water: "pond" },
  desert: { a: "clay:10", b: "clay:11", lo: "clay:9", hi: "clay:12", line: "clay:8", kind: "sand", path: ["clay:7", "clay:8", "clay:9", "clay:10"], mass: "rock", rocks: ["red"], blades: ["wood:5", "sand:2", "gold:6", "gold:8", "gold:10"], decor: ["pebbles", "sprig-green", "pebbles", "bone", "sprig-dry"], water: "oasis" },
  seaside: { a: "clay:11", b: "clay:12", lo: "clay:10", hi: "sand:10", line: "clay:9", kind: "sand", path: ["clay:8", "clay:9", "clay:10", "clay:11"], mass: "verge", trees: { small: ["green", "light"], tall: ["green", "light"], bush: ["green", "light"] }, grass: GRASS, rocks: ["brown"], blades: ["moss:3", "mead:4", "mead:6", "leaf:10", "leaf:12"], decor: ["shell-pink", "shell-white", "starfish", "pebbles", "shell-white"], water: "sea" },
  cave: { a: "slate:5", b: "slate:6", lo: "slate:4", hi: "slate:7", line: "slate:3", kind: "rock", path: ["slate:4", "slate:5", "slate:7", "slate:8"], mass: "rock", rocks: ["blue"], blades: ["blue:2", "blue:4", "blue:6", "blue:8", "frost:1"], decor: ["pebbles-blue"], water: "cave" },
};
// ---- indoors. face: joint, dark, main, light, pale. cap: the top of the wall. floor: two stones and the joint.
export const HALLS = {
  palace: { face: ["tile:2", "tile:4", "tile:5", "tile:7", "tile:9"], cap: ["tile:3", "tile:7", "tile:9", "tile:11", "tile:13"], out: "slate:0", floor: { a: ["putty:7", "putty:8", "putty:9", "putty:10"], b: ["tile:8", "tile:9", "tile:10", "tile:11"], joint: "tile:7" }, cloth: ["red:2", "red:4", "red:5", "gold:4", "gold:6", "gold:8"], banner: "banner-red", glow: "day" },
  halls: { face: ["ink:1", "plum:1", "stone:2", "stone:4", "stone:6"], cap: ["ink:2", "stone:3", "stone:5", "stone:7", "stone:8"], out: "ink:0", floor: { a: ["stone:4", "stone:5", "stone:6", "stone:7"], b: ["plum:3", "stone:3", "stone:4", "stone:5"], joint: "stone:1", odd: 0.4 }, cloth: ["plum:1", "rose:0", "rose:1", "sand:2", "sand:4", "sand:6"], banner: "banner-plum", glow: "moon" },
  cellars: { face: ["ink:1", "slate:1", "slate:3", "slate:4", "slate:6"], cap: ["ink:2", "slate:3", "slate:5", "slate:7", "slate:8"], out: "ink:0", floor: { a: ["slate:4", "slate:5", "slate:6", "slate:7"], b: ["stone:4", "stone:5", "stone:6", "putty:5"], joint: "slate:2", odd: 0.42 }, moss: 0.3, puddles: 1, cloth: ["blue:1", "blue:3", "blue:4", "gold:3", "gold:5", "gold:7"] },
  ruins: { face: ["wood:2", "clay:3", "clay:5", "clay:7", "clay:9"], cap: ["wood:3", "clay:6", "clay:8", "clay:10", "clay:12"], out: "wood:0", floor: { a: ["clay:7", "clay:8", "clay:9", "clay:10"], b: ["sand:3", "sand:4", "sand:5", "sand:6"], joint: "clay:5", odd: 0.4 }, sandy: 1, cloth: ["red:2", "red:4", "red:5", "gold:4", "gold:6", "gold:8"] },
  spire: { face: ["ink:0", "slate:1", "stone:1", "stone:3", "stone:5"], cap: ["ink:2", "stone:2", "stone:4", "stone:6", "stone:7"], out: "ink:0", floor: { a: ["stone:3", "stone:4", "stone:5", "stone:6"], b: ["slate:4", "slate:5", "slate:6", "slate:6"], joint: "stone:1", odd: 0.35 }, cloth: ["blue:1", "blue:2", "blue:3", "blue:0", "blue:5", "blue:6"], banner: "banner-blue", glow: "moon" },
  "temple-forest": { face: ["moss:0", "moss:2", "putty:2", "putty:4", "putty:6"], cap: ["moss:1", "putty:3", "putty:5", "putty:7", "putty:8"], out: "leaf:0", floor: { a: ["putty:3", "putty:4", "putty:5", "putty:6"], b: ["putty:4", "putty:5", "stone:6", "putty:6"], joint: "putty:1", edge: "leaf:7", odd: 0.4 }, moss: 1, slab: ["putty:4", "putty:6", "putty:7", "putty:8", "leaf:6"], leafy: 1, glow: "green" },
  "temple-desert": { face: ["wood:2", "clay:3", "clay:6", "clay:8", "clay:10"], cap: ["wood:4", "clay:7", "clay:9", "clay:11", "clay:12"], out: "wood:0", floor: { a: ["clay:7", "clay:8", "clay:9", "clay:10"], b: ["sand:4", "sand:5", "sand:6", "sand:7"], joint: "clay:5", odd: 0.38 }, sandy: 1, slab: ["clay:7", "clay:9", "clay:10", "clay:12", "red:6"], glow: "sun" },
  "temple-seaside": { face: ["sea:0", "tile:4", "tile:6", "tile:8", "tile:10"], cap: ["tile:3", "tile:8", "tile:10", "tile:12", "rose:8"], out: "blue:0", floor: { a: ["tile:8", "tile:9", "tile:10", "tile:11"], b: ["sea:7", "tile:9", "sea:8", "tile:11"], joint: "tile:6", odd: 0.35 }, slab: ["tile:8", "tile:11", "tile:12", "tile:14", "rose:6"], reef: 1, glow: "day" },
  "temple-field": { face: ["wood:2", "wood:6", "sand:2", "sand:4", "sand:6"], cap: ["wood:4", "sand:3", "sand:5", "sand:7", "sand:9"], out: "wood:0", floor: { a: ["sand:3", "sand:4", "sand:5", "sand:6"], b: ["gold:5", "sand:4", "sand:5", "gold:7"], joint: "sand:1", odd: 0.3 }, straw: 1, slab: ["sand:3", "sand:6", "sand:7", "sand:9", "red:5"], glow: "sun" },
  "temple-wardens": { face: ["ink:0", "slate:1", "slate:2", "slate:4", "slate:6"], cap: ["ink:1", "slate:3", "slate:5", "slate:7", "slate:9"], out: "ink:0", floor: { a: ["slate:3", "slate:4", "slate:5", "slate:6"], b: ["stone:3", "stone:4", "stone:5", "stone:5"], joint: "slate:1", odd: 0.35 }, slab: ["slate:3", "slate:5", "slate:6", "slate:8", "frost:0"], plates: 1, glow: "blue" },
  inside: { face: ["wood:2", "sand:5", "sand:7", "sand:8", "sand:9"], cap: ["wood:2", "wood:4", "wood:6", "wood:7", "wood:8"], out: "ink:1", floor: { a: ["wood:5", "wood:6", "wood:7", "wood:8"], b: ["wood:6", "wood:7", "wood:7", "wood:8"], joint: "wood:3" }, boards: 1, cloth: ["blue:2", "blue:4", "blue:5", "gold:4", "gold:6", "gold:8"], glow: "day" },
};
HALLS.dawnspire = HALLS.spire;
const kindly = (k, y) => k;

/* ---------- fields: how much of a thing a dot belongs to ---------- */
function fields(room, seed) {
  const W = room.w * S, H = room.h * S, kind = (x, y) => room.grid[Math.max(0, Math.min(room.h - 1, y))][Math.max(0, Math.min(room.w - 1, x))];
  return (test, wob = 0.16, sc = 19, fine = 0) => {
    const g = []; for (let y = -1; y <= room.h + 1; y += 1) { g.push([]); for (let x = -1; x <= room.w + 1; x += 1) g[y + 1].push(test(kind(x, y), x, y) ? 1 : 0); }
    const f = new Float32Array(W * H);
    if (!g.some((r) => r.includes(1))) return f;
    for (let y = 0; y < H; y += 1) { const gy = (y + 0.5) / S + 0.5, j = Math.floor(gy), v = gy - j, A = g[j], B = g[j + 1] || A; for (let x = 0; x < W; x += 1) { const gx = (x + 0.5) / S + 0.5, i = Math.floor(gx), u = gx - i, a = A[i], b = A[i + 1], d = B[i], e = B[i + 1]; let q = a === b && b === d && d === e ? a : (a * (1 - u) + b * u) * (1 - v) + (d * (1 - u) + e * u) * v; if (q > 0.02 && q < 0.98) q += (noise(x / sc, y / sc, seed) - 0.5) * wob + (fine ? (noise(x / 3, y / 3, seed + 9) - 0.5) * fine : 0); f[y * W + x] = q; } }
    return f;
  };
}
// How far out to sea, and what colour that is. Pale over the sand, then deeper in bands that thin into each other.
const SEA = run("sea:9 sea:7 sea:6 sea:4 sea:3 sea:2");
export function seaAt(d, x, y, t = 0) {
  const u = d + Math.sin(x / 28 + y / 40) * 0.26 + Math.sin(y / 16 - x / 46) * 0.2, v = u < 0.35 ? 0 : u < 0.9 ? (u - 0.35) / 0.55 : u < 1.6 ? 1 + (u - 0.9) / 0.7 : u < 2.8 ? 2 + (u - 1.6) / 1.2 : u < 4.4 ? 3 + (u - 2.8) / 1.6 : 4 + Math.min(1, (u - 4.4) / 2.5), n = Math.floor(v);
  let k = SEA[Math.min(5, n + (v - n > dith(x, y) ? 1 : 0))];
  // Small dashes of light and shade, the way he has them.
  const g = hash(x >> 2, y, 31); if (g > 0.93) k = step(k, 1); else if (g < 0.07) k = step(k, -1);
  return k;
}
export function offshore(w, h, sea) {
  const D = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_2, x) => (sea(x, y) ? 9 : 0)));
  for (let n = 1; n < 7; n += 1) for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) if (D[y][x] === 9) { let near = 0; for (let j = -1; j <= 1 && !near; j += 1) for (let i = -1; i <= 1; i += 1) if ((D[y + j] || [])[x + i] === n - 1) { near = 1; break; } if (near) D[y][x] = n; }
  return D.map((r) => r.map((v) => (v === 9 ? 7 : v)));
}

/* ---------- pieces used in and out of doors ---------- */
// The top edge of a wall in blocks: pale, with a joint every so often.
export function capstones(p, x, y, w, h, T, seed = 1, long = 13) {
  const K = T.map(c);
  p.each(x, y, w, h, (i, j) => { const a = i + Math.floor(hash(3, seed) * 9), n = Math.floor(a / long), u = a - n * long, v = j - y, g = hash(n, seed, 5); if (u === 0 || v === h - 1) return K[0]; const t = 2.4 + (g - 0.5) * 1.5 + (v === 0 ? 1 : v > h - 4 ? -0.9 : 0) + (u === 1 ? 0.5 : 0) + (noise(i / 4, j / 3, seed) - 0.5) * 1.1; const f = Math.floor(t); return K[Math.max(1, Math.min(4, f + (t - f > dith(i, j) ? 1 : 0)))]; });
}
export function capside(p, x, y, w, h, T, seed = 1, long = 13) {
  const K = T.map(c);
  p.each(x, y, w, h, (i, j) => { const a = j + Math.floor(hash(4, seed) * 9), n = Math.floor(a / long), v = a - n * long, u = i - x, g = hash(n, seed, 6); if (v === 0 || u === 0 || u === w - 1) return K[0]; const t = 2.4 + (g - 0.5) * 1.5 + (u === 1 || v === 1 ? 0.8 : u > w - 4 ? -0.8 : 0) + (noise(i / 4, j / 3, seed) - 0.5) * 1.1; const f = Math.floor(t); return K[Math.max(1, Math.min(4, f + (t - f > dith(i, j) ? 1 : 0)))]; });
}
// A carpet w dots wide: dark hem, a line of gold, diamonds up the middle, one to a square.
export function carpet(p, x, y, w, h, T, { end = false } = {}) {
  const [d, m, l, g0, g1, g2] = T.map(c), mid = x + (w - 1) / 2;
  p.each(x, y, w, h, (i, j) => {
    const u = Math.abs(i - mid), e = (w - 1) / 2 - u, v = ((j - (y + h)) % S + S * 40) % S, dv = Math.abs(v - 11.5), r = u + dv;
    if (e < 1) return d;
    if (e < 3) return (j + Math.round(e)) % 2 ? d : m;
    if (e < 5) return e < 4 ? g1 : g0;
    if (e < 6) return d;
    if (w > 30) {
      if (r > 6.5 && r < 8.6) return u < dv ? g1 : v < 12 ? g2 : g1; if (r > 2.5 && r < 4.2) return g0; if (r < 1.2) return g1;
      const q = e - 8; if (q >= 0 && q < 1.5 && dv > 5 && (v % 3)) return g0; if (r > 13 && r < 14.4 && u > 6 && (v + i) % 2 === 0) return g0;
    } else if (r > 3.5 && r < 5.4) return g1; else if (r < 1.2) return g0;
    const t = noise(i / 6, j / 5, 77) + (u < 8 ? 0.06 : 0); return t > 0.72 ? l : t < 0.2 ? d : m;
  });
  if (end) p.rect(x, y, w, 2, g1).rect(x, y + 2, w, 1, d);
}
// Slabs laid up the middle of a temple, with a mark cut in every fourth.
const CUT = {
  "temple-forest": [".....c.....", "....ccc....", "...c.c.c...", "..c..c..c..", "..c.ccc.c..", "...ccccc...", "....ccc....", ".....c.....", ".....c....."],
  "temple-desert": [".....c.....", ".c...c...c.", "..c.ccc.c..", "...ccccc...", "ccccc.ccccc", "...ccccc...", "..c.ccc.c..", ".c...c...c.", ".....c....."],
  "temple-seaside": ["....ccc....", "..cc.c.cc..", ".c.c.c.c.c.", ".c.c.c.c.c.", "..c.ccc.c..", "...c.c.c...", "....ccc....", "...ccccc..."],
  "temple-wardens": ["...ccccc...", "..cc...cc..", "cccc...cccc", "c....c....c", "cccc...cccc", "..cc...cc..", "...ccccc..."],
  "temple-field": ["c....c....c", "cc..ccc..cc", "ccccc.ccccc", "c.........c", "c.cc.c.cc.c", "ccccccccccc", ".ccccccccc."],
};
function pave(p, look, L, left, top, end) {
  const [joint, lo, mid, hi, cut] = L.slab.map(c), w = S * 2;
  for (let y = end - S, n = 0; y > top - S; y -= S, n += 1) {
    const whole = n % 4 === 2, parts = whole ? [[0, w]] : n % 2 ? [[0, 19], [19, w - 19]] : [[0, 29], [29, w - 29]];
    for (const [q, m] of parts) p.each(left + q, Math.max(top, y), m, Math.min(end, y + S) - Math.max(top, y), (i, j) => { const u = i - left - q, v = j - y; if (u === 0 || v === 0 || ((u < 2 || u > m - 2) && (v < 2 || v > S - 2))) return joint; if (v === 1 || u === 1) return hi; if (v === S - 1 || u === m - 1) return lo; const t = noise(i / 6, j / 4, n + q) + hash(n, q) * 0.3 - v / 90; return t > 0.82 ? hi : t < 0.38 ? lo : mid; });
    if (whole && y >= top) CUT[look].forEach((r, j) => [...r].forEach((k, i) => { if (k === "c") { p.set(left + 18 + i, y + 8 + j, cut); if (p.get(left + 18 + i, y + 9 + j) !== cut) p.set(left + 18 + i, y + 9 + j, hi); } }));
  }
}

/* ---------- out of doors ---------- */
function outdoors(room, L, out) {
  const W = room.w * S, H = room.h * S, p = new Plate(W, H), seed = [...String(room.seed || "x") + room.area].reduce((a, k) => (Math.imul(a, 31) + k.charCodeAt(0)) | 0, 7) >>> 0 % 99991, Z = seed % 997;
  const kind = (x, y) => room.grid[Math.max(0, Math.min(room.h - 1, y))][Math.max(0, Math.min(room.w - 1, x))], at = (f, x, y) => f[Math.max(0, Math.min(H - 1, y | 0)) * W + Math.max(0, Math.min(W - 1, x | 0))], field = fields(room, Z);
  const solid = (x, y) => { const k = kind(x, y); return k === "edge" || k === "wall"; };
  const path = field((k) => k === "path", 0.2, 26, 0.16), water = field((k) => k === "water", 0.14), wet = field((k) => k === "wet" || k === "water", 0.12), hide = field((k) => k === "hide", 0.2, 12), mass = field((k) => k === "edge" || k === "wall", 0.24, 17, 0.1);
  const A = c(L.a), B = c(L.b), lo = c(L.lo), hi = c(L.hi), P = L.path.map(c), line = c(L.line);
  // ---- the ground: one stone or grass, and paler patches of another, round at the edges
  const patch = (x, y) => noise(x / 62, y / 44, Z + 5) * 0.74 + noise(x / 21, y / 17, Z + 6) * 0.26;
  p.each(0, 0, W, H, (x, y) => {
    const v = patch(x, y), on = v > 0.52 + (dith(x, y) - 0.5) * 0.02, g = hash(x, y, Z);
    if (L.kind === "grass") { const d = (x + y * 2) % 7 === 0 && hash(x >> 2, y >> 1, Z + 3) > 0.45; return on ? (d ? hi : B) : d ? lo : A; }
    if (L.kind === "sand") { // long low ripples, and grains
      const s = (x * 0.35 + y + (noise(x / 80, y / 60, Z + 2) - 0.5) * 96) / 40, u = s - Math.floor(s), r = noise(x / 50 + Math.floor(s) * 5, y / 80, Z + 3); if (r > 0.56 && u < 0.05) return lo; if (r > 0.56 && u < 0.1) return on ? hi : B;
      return g > 0.985 ? lo : g < 0.012 ? hi : on ? B : A;
    }
    // rock: flat plates of it with a lit edge
    const q = noise(x / 26, y / 17, Z + 8), e = q - noise((x + 1) / 26, (y + 2) / 17, Z + 8), n = Math.floor(q * 7), m = Math.floor(noise((x + 1) / 26, (y + 1) / 17, Z + 8) * 7); return n !== m ? (e > 0 ? hi : line) : n % 2 ? B : g > 0.97 ? lo : A;
  });
  if (L.kind === "sand") for (let n = 0; n < (W * H) / 9000; n += 1) { const x = Math.floor(hash(n, 1, Z) * W), y = Math.floor(hash(n, 2, Z) * H); for (const [i, j] of [[0, 0], [3, 1], [6, 0]]) { p.set(x + i, y + j, lo); p.set(x + i + 1, y + j, lo); p.set(x + i, y + j + 1, hi); } }
  // ---- by the sea, the grass comes down to the sand under the trees
  if (L.mass === "verge") { const G = L.grass, Ga = c(G.a), Gb = c(G.b), Gl = c(G.lo), step_ = new Set((room.cliffs || []).flatMap((b) => b.flatMap(([x, t, f]) => Array.from({ length: f - t }, (_, n) => `${x},${t + n}`)))), v = field((k, x, y) => k === "edge" && !thin(x, y) && !step_.has(`${x},${y}`), 0.3, 14, 0.2); p.each(0, 0, W, H, (x, y, k) => { const q = at(v, x, y); if (q < 0.33) return k; if (q < 0.37) return c("clay:9"); if (q < 0.4) return c("mead:5"); const d = (x + y * 2) % 7 === 0 && hash(x >> 2, y >> 1, Z + 3) > 0.45; return patch(x, y) > 0.5 ? (d ? c(G.hi) : Gb) : d ? Gl : Ga; }); }
  // A strip of it with ground above and below isn't a wood, it's a step in the ground.
  function thin(x, y) { let u = 0, d = 0; while (u < 4 && solid(x, y - u)) u += 1; while (d < 4 && solid(x, y + d)) d += 1; return u + d - 1 <= (L.mass === "verge" ? 3 : 2) && y > 2 && y < room.h - 3; }
  // ---- wet sand
  p.each(0, 0, W, H, (x, y, k) => { const v = at(wet, x, y); if (v < 0.24 || at(water, x, y) > 0.5) return k; return dith(x, y) < (v - 0.24) * 5 ? (L.kind === "sand" ? (hash(x >> 1, y, Z) > 0.9 ? c("clay:8") : c("clay:9")) : step(k, -1)) : k; });
  // ---- the path: trodden earth with a ragged edge and grass hanging over it
  p.each(0, 0, W, H, (x, y, k) => {
    const v = at(path, x, y); if (v <= 0.44) return k;
    if (v <= 0.5) return L.kind === "grass" ? (hash(x, y, Z + 1) > 0.5 ? line : k) : k;
    if (at(path, x, y - 1) <= 0.5) return P[0]; if (v < 0.56) return P[1];
    const g = noise(x / 9, y / 6, Z + 12), h = hash(x, y, Z + 4); return h > 0.985 ? P[0] : h < 0.02 ? P[3] : g > 0.7 ? P[3] : g < 0.2 ? P[1] : P[2];
  });
  for (let n = 0; n < (W * H) / 2600; n += 1) { const x = Math.floor(hash(n, 5, Z) * W), y = Math.floor(hash(n, 6, Z) * H); if (at(path, x, y) < 0.62 || at(path, x + 5, y + 3) < 0.6) continue; p.set(x, y, P[1]); p.set(x + 1, y, P[1]); p.set(x + 2, y, P[1]); p.set(x, y + 1, P[0]); p.set(x + 1, y + 1, P[0]); p.set(x + 3, y + 1, P[3]); }
  // ---- water
  const wmask = new Uint8Array(W * H);
  if (room.grid.some((r) => r.includes("water"))) {
    const sea = L.water === "sea", far = sea && offshore(room.w, room.h, (x, y) => kind(x, y) === "water"), T = { pond: run("clay:10 clay:8 clay:5 sea:1 sea:4 sea:5 sea:7 sea:2 sea:11"), oasis: run("clay:9 clay:7 clay:4 sea:2 moss:6 sea:7 sea:9 sea:3 sea:11"), cave: run("slate:8 slate:4 slate:2 blue:1 sea:1 sea:2 sea:5 blue:2 frost:1") }[L.water] || [];
    const deep = (x, y) => { const a = Math.max(0, (x + 0.5) / S - 0.5), b = Math.max(0, (y + 0.5) / S - 0.5), i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, i1 = Math.min(room.w - 1, i + 1), j1 = Math.min(room.h - 1, j + 1); return (far[j][i] * (1 - u) + far[j][i1] * u) * (1 - v) + (far[j1][i] * (1 - u) + far[j1][i1] * u) * v; };
    p.each(0, 0, W, H, (x, y, k) => {
      const v = at(water, x, y);
      if (sea) { if (v <= 0.5) return k; wmask[y * W + x] = 1; const e = v + (noise(x / 13, y / 8, Z + 12) - 0.5) * 0.12; if (e < 0.55) return c("sea:12"); if (e < 0.6) return c("sea:10"); if (e < 0.64 && noise(x / 20, y / 9, Z) > 0.4) return c("sea:12"); return seaAt(deep(x, y), x, y); }
      if (v <= 0.38) return k; if (v <= 0.5) return v < 0.4 && L.kind === "grass" ? line : v > 0.47 ? T[1] : T[0]; // a lip of earth all round
      wmask[y * W + x] = 1; let bank = 0; for (let n = 1; n <= 6; n += 1) if (at(water, x, y - n) <= 0.5) { bank = n; break; }
      if (bank && bank < 3) return T[2]; if (bank && bank < 6) return dith(x, y) > (bank - 3) / 3 ? T[3] : T[7];
      if (at(water, x, y + 1) <= 0.5 || at(water, x - 1, y) <= 0.5 || at(water, x + 1, y) <= 0.5) return T[8];
      const q = v + (noise(x / 17, y / 12, Z + 15) - 0.5) * 0.3, g = hash(x >> 2, y, Z + 16); if (q > 0.98 - dith(x, y) * 0.03) return g > 0.95 ? T[4] : T[7]; return g > 0.92 ? T[6] : g < 0.08 ? T[7] : noise(x / 9, y / 5, Z) > 0.62 ? T[5] : T[4];
    });
    if (L.water === "pond" || L.water === "oasis") for (let n = 0; n < room.w * room.h; n += 1) { const gx = n % room.w, gy = Math.floor(n / room.w); if (kind(gx, gy) !== "water" || hash(gx, gy, Z + 40) > 0.16) continue; const x = gx * S + 6 + Math.floor(hash(gx, gy, 41) * 12), y = gy * S + 8 + Math.floor(hash(gx, gy, 42) * 10); if (at(water, x - 9, y) > 0.8 && at(water, x + 9, y) > 0.8 && at(water, x, y - 6) > 0.8) p.put(hash(gx, gy, 43) > 0.5 ? "lily" : "lily-flower", x, y); }
  }
  const snow = room.weather === "snow"; if (snow) snowed(p, L, at, path, water, Z);
  // ---- small things growing or lying about, in families
  const bare = (x, y) => at(path, x, y) < 0.4 && at(water, x, y) < 0.24 && at(wet, x, y) < 0.3 && at(hide, x, y) < 0.3 && !solid(Math.floor(x / S), Math.floor(y / S)) && !solid(Math.floor(x / S), Math.floor((y - 8) / S)) && ["floor"].includes(kind(Math.floor(x / S), Math.floor(y / S)));
  for (let gy = 0; gy < room.h; gy += 1) for (let gx = 0; gx < room.w; gx += 1) {
    const g = hash(gx, gy, Z + 50); if (kind(gx, gy) !== "floor" || g > (L.kind === "grass" ? 0.4 : 0.2)) continue;
    const name = L.decor[Math.floor(hash(gx, gy, Z + 51) * L.decor.length)], x = gx * S + 5 + Math.floor(hash(gx, gy, Z + 52) * 15), y = gy * S + 9 + Math.floor(hash(gx, gy, Z + 53) * 13), a = art(name === "tuft" ? `tuft-${room.area === "field" ? "field" : room.area === "forest" ? "forest" : "wick"}-${Math.floor(g * 997) % 3}` : name);
    if (a && bare(x - 5, y) && bare(x + 5, y) && bare(x, y - 6)) { if (name.startsWith("shell") || name.startsWith("star") || name.startsWith("peb") || name.startsWith("bone")) shadeUnder(p, x, y, a.w); if (snow && name === "twig") continue; grow(p, a, x, y, g * 1e4 % 2 > 1, snow); }
  }
  // ---- what can't be walked on
  const fronts = [], lights = []; if (room.bare) { hill(p, { mass, at, Z, room }); planks(p, room, kind); Object.assign(out, { p, rows: {}, wmask, still: [], blades: L.blades }); return; }
  const light = hourly(room.hour, room.weather);
  // the shade of it on the ground, away from the light
  const [sx, sy] = [light.x * 9, light.y * 7 + 3];
  p.light((x, y) => { const m0 = at(mass, x, y); if (m0 > 0.5) return -1.2; const s = Math.max(at(mass, x - sx, y - sy), at(mass, x - sx * 0.5, y - sy * 0.5)); return s > 0.44 ? -Math.min(light.deep, (s - 0.44) * 9) : 0; });
  if (room.hollow && L.mass !== "rock") rocks(p, room, { ...L, rocks: [L.kind === "sand" ? "red" : "brown"] }, { solid, Z, W, H }), sunk(p, room, solid);
  else if (L.mass === "wood" || L.mass === "verge") woods(p, room, L, { solid, thin, Z, W, H });
  else rocks(p, room, L, { solid, Z, W, H });
  planks(p, room, kind);
  pits(p, room, kind, P);
  // ---- a slow change of light over the whole of it
  p.light((x, y) => (noise(x / 110, y / 90, Z + 60) - 0.5) * 1.5 - 0.1);
  if (room.weather === "rain") out.pools = puddles(p, room, kind, Z);
  const rows = {}; for (let gy = 0; gy < room.h; gy += 1) for (let gx = 0; gx < room.w; gx += 1) if (kind(gx, gy) === "hide") for (let r = 0; r < 3; r += 1) for (let q = 0; q < 2; q += 1) { const v = hash(gx * 2 + q, gy * 3 + r, Z); if (snow && hash(gx * 5 + q, gy * 7 + r, Z + 33) < 0.3) continue; const bx = gx * 16 + q * 8 + 4 + (r % 2) * 4 + Math.round((v - 0.5) * 3), by = gy * 16 + 8 + r * 5; (rows[by] ||= []).push([bx, by, Math.floor(v * 3)]); }
  Object.assign(out, { p, rows, wmask, still: fronts, blades: room.weather === "snow" ? (room.area === "field" || L.blades[0].startsWith("gold") ? ["sand:3", "sand:5", "sand:7", "sand:9", "slate:12"] : [L.blades[0], L.blades[1], L.blades[2], L.blades[4], "slate:12"]) : L.blades, bent: room.weather === "snow" });
}
// Down a well: the day falls in from the hole above on the open ground, and the rock goes back into the dark all round it.
function sunk(p, room, solid) {
  const w = room.w + 1, d = [], far = (x, y) => { let n = 9; for (let j = -7; j <= 7; j += 1) for (let i = -7; i <= 7; i += 1) if (x + i >= 0 && y + j >= 0 && x + i < room.w && y + j < room.h && !solid(x + i, y + j)) n = Math.min(n, Math.hypot(i, j * (j < 0 ? 0.9 : 1.15))); return n; };
  for (let y = 0; y <= room.h; y += 1) for (let x = 0; x <= room.w; x += 1) d[y * w + x] = far(x, y);
  let cx = 0, cy = 0, n = 0; for (let y = 0; y < room.h; y += 1) for (let x = 0; x < room.w; x += 1) if (!solid(x, y)) { cx += x; cy += y; n += 1; } cx = (cx / n + 0.5) * S; cy = (cy / n + 0.5) * S;
  p.light((x, y) => {
    const u = Math.max(0, x / S - 0.5), v = Math.max(0, y / S - 0.5), i = Math.min(room.w - 1, Math.floor(u)), j = Math.min(room.h - 1, Math.floor(v)), a = u - i, b = v - j, q = (d[j * w + i] * (1 - a) + d[j * w + i + 1] * a) * (1 - b) + (d[(j + 1) * w + i] * (1 - a) + d[(j + 1) * w + i + 1] * a) * b;
    if (q > 0.9) return -Math.min(13, (q - 0.9) * 1.75 + (noise(x / 30, y / 24, 5) - 0.5));
    const r = Math.hypot((x - cx) / 1.05, y - cy) / S; return r < 2.6 ? 0.9 : r < 4.4 ? 0.9 - (r - 2.6) * 0.75 : -0.45 - (r - 4.4) * 0.5; // the round of light on the floor
  });
}
// The top of a hill with nothing on it: the grass goes over the edge and on down, darker and darker, to a country with a few lamps lit in it. Past the gate the road goes over the brow, and there's the sky.
function hill(p, { mass, at, Z, room }) {
  const W = p.w, H = p.h, gy = Math.max(1, room.grid.findIndex((r) => r.includes("path") && r.includes("edge") && r.indexOf("path") > 3)) * S, door = room.grid[Math.round(H / S / 2)].indexOf("path"); void door;
  const row = (y) => { let a = -1, b = -1; const r = room.grid[Math.min(room.h - 1, Math.floor(y / S))]; r.forEach((k, i) => { if (k === "path") { if (a < 0) a = i; b = i + 1; } }); return [a * S, b * S]; };
  const gate = Math.max(gy, 10 * S), brow = gate - 74, sky = brow - 30, [l0, r0] = row(gate + 2), cx = (l0 + r0) / 2;
  const crest = (x) => brow + ((x - cx) / 150) ** 2 * 58 + (noise(x / 22, 4, Z + 81) - 0.5) * 7, far = new Float32Array(W * H).fill(999);
  for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) { const u = (y - brow) / (gate - brow), on = y >= gate ? at(mass, x, y) <= 0.5 : y > crest(x) && Math.abs(x - cx) < 40 + 34 * Math.sqrt(Math.max(0, u)) + (noise(x / 9, y / 9, Z + 70) - 0.5) * 10; if (on) far[y * W + x] = 0; }
  for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) { const i = y * W + x; if (x) far[i] = Math.min(far[i], far[i - 1] + 1); if (y) far[i] = Math.min(far[i], far[i - W] + 0.8, x ? far[i - W - 1] + 1.3 : 999, x < W - 1 ? far[i - W + 1] + 1.3 : 999); }
  for (let y = H - 1; y >= 0; y -= 1) for (let x = W - 1; x >= 0; x -= 1) { const i = y * W + x; if (x < W - 1) far[i] = Math.min(far[i], far[i + 1] + 1); if (y < H - 1) far[i] = Math.min(far[i], far[i + W] + 1.8, x ? far[i + W - 1] + 2 : 999, x < W - 1 ? far[i + W + 1] + 2 : 999); }
  const G = run("mead:5 mead:4 mead:3 leaf:4 leaf:3 leaf:2 moss:1"), V = run("slate:0 blue:1 slate:2 blue:2 slate:3"), N = run("ink:1 slate:0 blue:0 blue:1 blue:2 blue:3"), P = run("clay:4 clay:6 clay:7"), long = 96;
  p.light((x, y) => (noise(x / 60 + y / 200, y / 16, Z + 71) - 0.5) * 1.6);
  p.each(0, 0, W, H, (x, y, k) => {
    const d = far[y * W + x];
    if (!d) { // on the top of it. Past the gate the road gets narrower and goes over the brow
      if (y >= gate) return k; const u = (y - brow) / (gate - brow), w = (r0 - l0) / 2 * (0.42 + 0.58 * u) + (noise(y / 7, 3, Z) - 0.5) * 5, q = Math.abs(x - cx - Math.sin(u * 3) * 6);
      if (y < crest(x) + 2) return c("mead:8"); if (q < w) return q > w - 2 ? P[0] : noise(x / 9, y / 6, Z + 12) > 0.62 ? P[2] : P[1]; return noise(x / 30, y / 18, Z + 4) > 0.5 ? c("mead:6") : c("mead:5"); }
    const edge = long * (0.82 + (noise(x / 26, y / 22, Z + 76) - 0.5) * 0.5);
    if (y > crest(x) - 1 && (d < edge || y < gate + 30)) { if (y < crest(x) + 1) return c("mead:4"); const t = (d / edge) * 6.4 + (noise(x / 19, y / 12, Z + 72) - 0.5) * 1.5, f = Math.floor(t), g = G[Math.max(0, Math.min(6, f + (t - f > 0.7 + dith(x, y) * 0.3 ? 1 : 0)))], b = hash(x >> 1, Math.floor((y + (x >> 1) % 5) / 7), Z + 77); return b > 0.93 && (y + (x >> 1) % 5) % 7 < 4 ? step(g, 1) : g; }
    if (y < sky + Math.round(noise(x / 34, 2, Z + 78) * 16 + noise(x / 9, 5, Z + 78) * 3) - 8) { const t = (y / sky) ** 1.6 * 4.6, f = Math.floor(t); return N[Math.max(0, Math.min(5, f + (t - f > 0.5 + dith(x, y) * 0.5 ? 1 : 0)))]; }
    // fields and woods a long way down: flat pieces of them, with hedges between
    const a = Math.floor((x + y * 0.6 + noise(x / 60, y / 40, Z) * 30) / 46), b = Math.floor((y - x * 0.16 + noise(x / 50, y / 50, Z + 1) * 22) / 22), h = hash(a, b, Z + 73); return ((x + y * 0.6 + noise(x / 60, y / 40, Z) * 30) / 46 - a) * 46 < 1.5 || ((y - x * 0.16 + noise(x / 50, y / 50, Z + 1) * 22) / 22 - b) * 22 < 1.5 ? V[0] : h > 0.72 ? (dith(x, y) > 0.8 ? V[3] : V[2]) : h > 0.34 ? V[1] : (hash(x >> 2, y >> 1, Z) > 0.7 ? V[1] : V[0]);
  });
  for (let n = 0; n < W / 26; n += 1) { const x = Math.floor(hash(n, 5, Z + 82) * W), y = Math.floor(sky + 6 + hash(n, 6, Z + 82) * Math.max(4, crest(x) - sky - 14)); if (y < crest(x) - 5 && y > 3) p.rect(x - 1, y, 4, 2, c("wood:4")).rect(x, y - 1, 2, 4, c("wood:4")).rect(x, y, 2, 2, c(n % 3 ? "gold:8" : "gold:10")); }
  // stars, and lamps in the windows of places too small to have a name
  for (let n = 0; n < W / 9; n += 1) { const x = Math.floor(hash(n, 1, Z + 79) * W), y = Math.floor(hash(n, 2, Z + 79) * (sky - 14)); p.set(x, y, c(n % 4 ? "slate:8" : "slate:12")); if (n % 9 === 0) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.set(x + i, y + j, c("slate:6")); }
  for (let n = 0; n < (W * H) / 9000; n += 1) { const X = Math.floor(hash(n, 1, Z + 75) * W), Y = Math.floor(sky + 12 + hash(n, 2, Z + 75) * (H - sky)); for (let q = 0; q < 2 + (n % 4); q += 1) { const x = X + Math.floor((hash(n, q, Z + 80) - 0.5) * 34), y = Y + Math.floor((hash(q, n, Z + 80) - 0.5) * 12); if (y < 2 || y >= H - 2 || x < 2 || x > W - 3 || far[y * W + x] < long * 1.1) continue; p.rect(x - 1, y, 4, 2, c("wood:4")).rect(x, y - 1, 2, 4, c("wood:4")).rect(x, y, 2, 2, c(q ? "gold:8" : "gold:10")); } }
}
function shadeUnder(p, x, y, w) { for (let i = -(w >> 1); i <= (w >> 1) + 1; i += 1) { p.shade(x + i, y + 1, -1); if (Math.abs(i) < w / 3) p.shade(x + i + 1, y + 2, -1); } }
// Where the light comes from at each hour: how far a shadow's thrown, and how dark it is.
export function hourly(hour, weather) {
  if (["rain", "fog", "snow"].includes(weather)) return { x: 0.25, y: 0.35, long: 0.25, deep: 1.2 };
  return { day: { x: 0.7, y: 0.35, long: 0.55, deep: 2 }, sunset: { x: 1.6, y: 0.2, long: 1.25, deep: 2.2 }, dawn: { x: -1.5, y: 0.2, long: 1.15, deep: 1.8 }, night: { x: 0.6, y: 0.4, long: 0.5, deep: 1.7 }, deep: { x: 0.5, y: 0.4, long: 0.4, deep: 1.5 }, gloom: { x: 0.4, y: 0.4, long: 0.35, deep: 1.5 } }[hour] || { x: 0.7, y: 0.35, long: 0.55, deep: 2 };
}
const some = new Map(); const pick = (start, v) => { if (!some.has(start)) some.set(start, arts(start)); const l = some.get(start); return l.length ? art(l[Math.floor(v * l.length) % l.length]) : null; };
// The wood: a round tree to a square, tall ones where there's wood behind them, bushes where somebody could be stood behind.
function woods(p, room, L, { solid, thin, Z }) {
  const palms = L.mass === "verge", stand = [];
  const faces = new Set((room.cliffs || []).flatMap((b) => b.flatMap(([x, t, f, past]) => (past ? [] : Array.from({ length: f - t }, (_, n) => `${x},${t + n}`))))), step_ = (x, y) => faces.has(`${x},${y}`);
  for (const b of room.cliffs || []) cliff(p, b, Z);
  for (let y = -1; y <= room.h + 2; y += 1) for (let x = -1; x <= room.w; x += 1) {
    if (!solid(x, y)) continue;
    let u = 0; while (u < 3 && solid(x, y - 1 - u)) u += 1;
    const l = solid(x - 1, y), r = solid(x + 1, y), g = hash(x, y, Z + 70), h = hash(y, x, Z + 71), roomy = l && r && solid(x - 1, y - 1) && solid(x + 1, y - 1), white = room.weather === "snow", foot = !solid(x, y + 1), j = (l && r ? (g - 0.5) * 9 + (y % 2 ? 6 : -6) * (roomy ? 1 : 0.3) : l ? -2 : r ? 2 : 0);
    const X = x * S + 12 + j, Y = (y + 1) * S - 2 - Math.floor(h * 3), t = L.trees, k = (list) => { const n = white && hash(x, y, Z + 90) > 0.22 ? list.filter((q) => q !== "autumn") : list; return n[Math.floor(h * 991) % n.length]; }; // in the snow most of them have dropped their leaves
    if (palms && step_(x, y)) continue;
    if (u === 0) { // one row of round bushes is a string of beads: a smaller one behind each side, and now and then a small tree
      if (g < 0.24) stand.push([Y, X, pick(`small-${k(t.small)}-`, h * 7), h > 0.5]); else stand.push([Y, X, pick(`bush-${k(t.bush)}-`, g * 7), g > 0.5]);
      if (r) stand.push([Y - 5 - Math.floor(h * 3), x * S + 24, pick(`bush-${k(t.bush)}-`, h * 11), h > 0.5]); if (solid(x, y + 1)) stand.push([Y + 7, X + (g > 0.5 ? 8 : -8), pick(`bush-${k(t.bush)}-`, h * 5), g > 0.5]); continue; }
    if (u >= 2 && roomy && g < 0.42) stand.push([Y, X, t.firs && h < t.firs ? pick("fir-", g) : pick(`tall-${k(t.tall)}-`, g), h > 0.5]);
    else if (palms && foot && g > 0.62) stand.push([Y, X, pick("palm-", g), h > 0.5]);
    else stand.push([Y, X, t.firs && h < t.firs * 0.6 ? pick("fir-", h) : pick(`small-${k(t.small)}-`, g), h > 0.5]);
  }
  stand.sort((a, b) => a[0] - b[0]);
  for (const [Y, X, a, flip] of stand) { if (!a) continue; const w = a.w * 0.42; p.each(Math.round(X - w), Y - 3, Math.round(w * 2) + 3, 7, (i, j, k) => (((i - X - 1) / (w + 1)) ** 2 + ((j - Y) / 3.6) ** 2 < 1 ? step(k, -2) : k)); grow(p, a, X, Y, flip, room.weather === "snow"); }
}
// A step in the ground, hedge to hedge in one piece: the upper sand comes to a pale broken edge, and under it the rock goes down in ledges to a dark foot.
function cliff(p, band, Z) {
  const T = run("wood:1 wood:3 clay:2 clay:4 sand:5 sand:7 sand:9"), x0 = band[0][0] * S, x1 = (band[band.length - 1][0] + 1) * S, col = new Map(band.map((b) => [b[0], b])), last = band[band.length - 1];
  const get = (i, k) => { const x = Math.floor(i / S); return (col.get(x) || (i < x0 ? band[0] : last))[k] * S; }; // eased from one column to the next, so nothing's cut off square
  const line = (i, k) => { let n = 0; for (let d = -14; d <= 14; d += 4) n += get(i + d, k); return n / 8; };
  for (let i = x0; i < x1; i += 1) {
    const foot = Math.round(line(i, 2) - 2 + (noise(i / 6, 2, Z + 32) - 0.5) * 6), top = Math.round(Math.max(line(i, 1) + 7, foot - 50) + (noise(i / 11, 1, Z + 31) - 0.5) * 7), tall = Math.max(1, foot - top), lean = (line(i + 5, 2) - line(i - 5, 2)) / 10; // where it turns away from you it's in the light or out of it
    for (let j = Math.round(line(i, 1)) - 6; j < top; j += 1) if ((j - line(i, 1) + 6) / 9 > dith(i, j)) p.set(i, j, step(p.get(i, j), 1)); // the sand's paler up here
    for (let j = top; j < foot + 13; j += 1) {
      if (j >= foot) { if (dith(i, j) > (j - foot) / 13) p.set(i, j, step(p.get(i, j), j < foot + 4 ? -3 : -2)); continue; }
      const d0 = j - top; if (d0 < 3) { p.set(i, j, c(d0 === 0 ? "sand:11" : d0 === 1 ? "sand:10" : "sand:7")); continue; } if (d0 === 3 || j > foot - 2) { p.set(i, j, T[0]); continue; }
      const d = d0 - 4 + Math.round((noise(i / 14, 5, Z + 35) - 0.5) * 9), n = Math.floor(d / 9), q = ((d % 9) + 9) % 9, wide = 13 + Math.floor(hash(n, 1, Z + 3) * 11), a = i + Math.floor(hash(n, 7, Z) * 31), m = Math.floor(a / wide), u = a - m * wide, v = d0 / tall;
      if (q === 8 && noise(i / 7, n * 3, Z + 36) > 0.3) { p.set(i, j, T[1]); continue; } if (u === 0 && hash(m, n, Z + 37) > 0.35 && q < 8) { p.set(i, j, T[1]); continue; }
      const t = 5.1 - v * 2.6 - Math.max(-1, Math.min(1, lean)) * 1.1 + (hash(m, n, Z + 34) - 0.5) * 1.6 + (q === 0 ? 1.4 : q > 5 ? -0.8 : 0) + (u === 1 ? 0.7 : u > wide - 3 ? -0.6 : 0), f = Math.floor(t); p.set(i, j, T[Math.max(1, Math.min(6, f + (t - f > dith(i, j) ? 1 : 0)))]);
    }
  }
  // Tufts along the top, where there's a bit of soil.
  for (let i = x0 + 6; i < x1 - 6; i += 11) if (hash(i, 3, Z + 38) > 0.55) { const y = Math.round(Math.max(line(i, 1) + 7, line(i, 2) - 52)); for (let k = -3; k <= 3; k += 1) { const h = 3 + Math.floor(hash(i + k, 5, Z) * 5) - Math.abs(k); for (let j = 0; j < h; j += 1) p.set(i + k, y + 1 - j, c(j > h - 2 ? "leaf:10" : j > 1 ? "mead:6" : "mead:4")); } }
}
// Boulders the same way, bigger ones further in.
function rocks(p, room, L, { solid, Z }) {
  const stand = [], n = L.rocks[0];
  for (let y = -1; y <= room.h + 2; y += 1) for (let x = -1; x <= room.w; x += 1) {
    if (!solid(x, y)) continue;
    let u = 0; while (u < 3 && solid(x, y - 1 - u)) u += 1;
    const l = solid(x - 1, y), r = solid(x + 1, y), g = hash(x, y, Z + 70), h = hash(y, x, Z + 71), roomy = l && r && solid(x - 1, y - 1) && solid(x + 1, y - 1), j = l && r ? (g - 0.5) * 3 + (y % 2 ? 6 : -6) * (roomy ? 1 : 0.4) : l ? -1 : r ? 1 : 0;
    const X = x * S + 12 + j, Y = (y + 1) * S - 1 - Math.floor(h * 2), m = Math.floor(g * 977);
    if (n === "red" && m % 6 === 0) stand.push([Y, X, h > 0.45 ? pick("bush-dry-", h * 7) : pick(u >= 2 ? "cactus-tall-" : "cactus-low-", h * 7), h > 0.5]);
    else if (u >= 2 && roomy && m % 6 === 1) stand.push([Y, X, pick(`crag-${n}-`, h), false]);
    else if (l && r && m % 6 === 2) stand.push([Y, X, { w: 40 + Math.floor(h * 12), h: 19 + Math.floor(h * 6) }, false]); // a wide flat one, that two others lean on
    else if (u && l && r && m % 6 === 3) stand.push([Y, X, { w: 22 + Math.floor(h * 6), h: 42 + Math.floor(h * 12) }, false]); // and one stood on its end
    else if (u && !roomy && m % 6 === 4) { stand.push([Y, X - 7, pick(`rock-${n}-`, h * 7), false], [Y - 4, X + 9, pick(`rock-${n}-`, h * 11), false]); if (n === "red") stand.push([Y + 3, X + (l ? 9 : -9), pick("bush-dry-", h * 3), false]); } // some small ones, and something growing in the gap
    else stand.push([Y, X, pick(u || !(l && r) ? `boulder-${n}-` : `rock-${n}-`, h * 7), false]);
  }
  stand.sort((a, b) => a[0] - b[0]);
  for (const [Y, X, a, flip] of stand) { if (!a) continue; const w = a.w * 0.48; p.each(Math.round(X - w), Y - 3, Math.round(w * 2) + 3, 7, (i, j, k) => (((i - X - 1) / (w + 1)) ** 2 + ((j - Y) / 3.6) ** 2 < 1 ? step(k, -2) : k)); if (a.k) p.put(a, X, Y, { flip: false }); else slab(p, X, Y, a.w, a.h, n, Z); }
}
// One big stone, w by h: flat faced, in beds that show as lines across it, lit from above on the left and chipped at the corners.
const STONES = { red: "wood:1 clay:2 clay:4 clay:5 clay:7 clay:9 clay:10", brown: "wood:1 wood:3 clay:2 clay:3 clay:5 clay:7 clay:9", blue: "ink:1 slate:1 slate:3 slate:4 slate:6 slate:8 slate:9" };
function slab(p, X, Y, w, h, kind, Z) {
  const T = run(STONES[kind] || STONES.brown), x0 = Math.round(X - w / 2), y0 = Math.round(Y - h + 1), e = (i, j) => { const u = Math.abs((i - x0 - w / 2 + 0.5) / (w / 2)), v = (j - y0) / h, top = 1 - v; return u ** 4 + (top > 0.5 ? ((top - 0.5) * 2) ** 3.4 : 0) + (v > 0.86 ? (v - 0.86) * 2.4 : 0) + (noise(i / 5, j / 5, X + Z) - 0.5) * 0.24 < 1; };
  p.each(x0 - 1, y0 - 1, w + 2, h + 2, (i, j, k) => {
    if (!e(i, j)) return k; if (!e(i - 1, j) || !e(i + 1, j) || !e(i, j - 1) || !e(i, j + 1) || j === Math.round(Y)) return T[0];
    let d = 1; while (d < 6 && e(i, j - d)) d += 1; const u = (i - x0) / w, v = (j - y0) / h, bed = Math.round(j + (noise(i / 9, 3, X) - 0.5) * 5 + (i - x0) * 0.08), n = Math.floor(bed / 8), q = ((bed % 8) + 8) % 8;
    if (q === 0 && noise(i / 6, n * 5, X) > 0.42 && d > 4) return T[2]; if (hash(n, Math.floor((i + n * 7) / 13), X | 0) > 0.6 && (i + n * 7) % 13 === 0 && d > 4) return T[2];
    const t = 4.7 - v * 2.4 - Math.max(0, u - 0.62) * 3.4 + (d < 4 ? 1.1 : 0) + (q === 1 ? 0.6 : 0) + (noise(i / 7, j / 5, X + 3) - 0.5) * 1.3, f = Math.floor(t); return T[Math.max(1, Math.min(6, f + (t - f > 0.3 + dith(i, j) * 0.4 ? 1 : 0)))];
  });
}
// Boards over water, with the posts that hold them up.
function planks(p, room, kind) {
  const [k0, k1, k2, k3, k4] = ["wood:1", "wood:4", "wood:6", "wood:8", "wood:9"].map(c), on = (x, y) => kind(x, y) === "pier";
  for (let gy = 0; gy < room.h; gy += 1) for (let gx = 0; gx < room.w; gx += 1) {
    if (!on(gx, gy)) continue; const x0 = gx * S, y0 = gy * S, up = on(gx, gy - 1) || on(gx, gy + 1), side = on(gx - 1, gy) || on(gx + 1, gy), across = up && !(side && !up); // boards lie across the way you walk
    p.each(x0, y0, S, S, (x, y) => { const a = across ? y : x, b = across ? x : y, n = Math.floor(a / 6), v = a % 6, q = (b + n * 17) % 41, g = hash(Math.floor((b + n * 17) / 41), n, 3); if (v === 5) return k0; if (q === 0) return k1; const t = 1.2 + g * 1.6 + (v === 0 ? 1 : v === 4 ? -0.7 : 0) + (noise(b / 9, n * 3 + v, 5) - 0.5); return [k1, k2, k3, k4][Math.max(0, Math.min(3, Math.floor(t)))]; });
    const l = !on(gx - 1, gy), r = !on(gx + 1, gy), t = !on(gx, gy - 1), d = !on(gx, gy + 1);
    if (l) p.rect(x0, y0, 1, S, k0); if (r) p.rect(x0 + S - 1, y0, 1, S, k0); if (t) p.rect(x0, y0, S, 1, k0);
    if (d) { p.rect(x0, y0 + S - 4, S, 1, k0); p.rect(x0, y0 + S - 3, S, 3, k1); for (const q of [3, 18]) p.rect(x0 + q, y0 + S, 4, 5, k0).rect(x0 + q + 1, y0 + S, 2, 4, k1); p.light((x, y) => (dith(x, y) > (y - y0 - S) / 9 ? -2 : 0), x0, y0 + S, S, 7); }
    for (const [yes, x, y] of [[l && t, 1, 1], [r && t, S - 6, 1], [l && d, 1, S - 7], [r && d, S - 6, S - 7]]) if (yes) { p.rect(x0 + x - 1, y0 + y - 5, 7, 9, k0); p.rect(x0 + x, y0 + y - 4, 5, 3, k4); p.rect(x0 + x, y0 + y - 1, 5, 4, k2); p.rect(x0 + x + 3, y0 + y - 1, 2, 4, k1); }
  }
}
function pits(p, room, kind, P) {
  for (let gy = 0; gy < room.h; gy += 1) for (let gx = 0; gx < room.w; gx += 1) if (kind(gx, gy) === "hole") p.each(gx * S, gy * S, S, S, (x, y, k) => { const u = (x % S - 11.5) / 11, v = (y % S - 12) / 9.6, d = u * u + v * v + (noise(x / 4, y / 4, 9) - 0.5) * 0.2; return d > 1 ? k : d > 0.82 ? (v < 0 ? step(P[0], -2) : P[3]) : v + dith(x, y) * 0.5 < -0.2 ? c("wood:1") : c("ink:0"); });
}
function puddles(p, room, kind, Z) {
  const pools = [], some_ = room.grid.some((r) => r.includes("path")), on = (x, y) => kind(x, y) === (some_ ? "path" : "floor");
  for (let gy = 2; gy < room.h - 2; gy += 1) for (let gx = 1; gx < room.w - 2; gx += 1) {
    if (hash(gx, gy, Z + 80) < 0.86 || !on(gx, gy) || !on(gx + 1, gy) || pools.some(([a, b]) => Math.abs(a * 1.5 - gx * S) < 70 && Math.abs(b * 1.5 - gy * S) < 60)) continue;
    const cx = (gx + 1) * S, cy = gy * S + 13, rx = 15 + hash(gx, gy, 81) * 8, ry = 5 + hash(gx, gy, 82) * 3; pools.push([cx / 1.5, cy / 1.5, rx / 1.9, ry / 1.9]);
    // The ground a tone darker where it's wet, soft at the edge, and a long lick of sky lying in the middle of it.
    p.each(Math.round(cx - rx * 1.6), Math.round(cy - ry * 1.8), Math.round(rx * 3.2), Math.round(ry * 3.6), (x, y, k) => {
      const d = Math.sqrt(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2) + (noise(x / 9, y / 6, Z + 83) - 0.5) * 0.5; if (d > 1.4) return k; if (d > 0.7) return d < 1.1 || (1.4 - d) / 0.3 > dith(x, y) ? step(k, -1) : k;
      return d > 0.58 ? step(k, -2) : y < cy - ry * 0.12 ? c("slate:8") : (x + y * 3) % 23 < 7 && y > cy ? c("slate:11") : c("slate:9"); });
  }
  return pools;
}
// Snow on everything that grows, with its own shade; what's trodden or wet stays as it is.
function snowed(p, L, at, path, water, Z) {
  const K = run("blue:3 blue:5 slate:8 slate:10 slate:12 stone:12"), green = new Set(["mead", "turf", "leaf", "moss"]);
  p.each(0, 0, p.w, p.h, (x, y, k) => { const [r, n] = kin(k), lie = (noise(x / 58 + y / 90, y / 13, Z + 92) - 0.5) * 1.8; if (!green.has(r) && !(["gold", "sand", "clay"].includes(r) && L.kind === "grass" && at(path, x, y) < 0.5)) return k; if (at(water, x, y) > 0.4) return k; const top = !green.has(kin(p.get(x, y - 1))[0]) || kin(p.get(x, y - 1))[1] < 2, v = (r === "moss" ? n * 0.5 : r === "leaf" ? n * 0.45 : n * 0.55) + (noise(x / 40, y / 26, Z + 90) - 0.5) * 2.2 + lie + (top ? 0.5 : 0) - 0.5, f = Math.floor(v); return K[Math.max(0, Math.min(5, f + (v - f > dith(x, y) ? 1 : 0)))]; });
}

// Something growing: as it is, or cold, with snow on the top of it and its leaves showing underneath.
function grow(p, a, X, Y, flip, snow) {
  if (!snow) { p.put(a, X, Y, { flip }); return; }
  p.put(a, X, Y, { flip, map: FROSTED });
  const x0 = Math.round(X) - (flip ? a.w - 1 - a.ax : a.ax), y0 = Math.round(Y) - a.ay, K = SNOWS, small = a.h < 12, at = (i, j) => (i >= 0 && i < a.w && j >= 0 && j < a.h ? a.k[j * a.w + (flip ? a.w - 1 - i : i)] : 0);
  // Three ways it lies: heavy, with a scalloped hem; blown to one side; and only a dusting, with leaves showing through.
  const how = small ? 0 : Math.floor(hash(Math.round(X), Math.round(Y), 17) * 3), side = hash(Math.round(Y), Math.round(X), 18) > 0.4 ? -1 : 1;
  for (let i = 0; i < a.w; i += 1) { let run = 99; for (let j = 0; j < a.h; j += 1) { const k = at(i, j); if (!k) { run = -1; continue; } run = run === -1 || !at(i, j - 1) ? 0 : run + 1; if (run < 1 && !small && how === 2) continue; const u = (i / a.w - 0.5) * 2, big = a.h > 30 ? 0.84 : 1;
    const deep = small ? 2 : how === 0 ? a.h * 0.6 * big - Math.abs(Math.sin(i * 0.42 + X)) * 4 - u * u * 2 : how === 1 ? a.h * big * (0.4 + u * side * 0.32) + (noise(i / 5, X, 19) - 0.5) * 7 : a.h * big * 0.27 + (noise(i / 4, Y, 20) - 0.5) * 9, v = small ? run : j;
    if (v > deep || (how === 2 && !small && noise((X + i) / 4, (Y + j) / 3, 21) > 0.62)) { if (a.h > 16 && kin(k)[1] > 5 && noise((X + i) / 5, (Y + j) / 3, 8) > 0.66) p.set(x0 + i, y0 + j, K[1]); continue; } const t = 3.5 - (v / Math.max(3, deep)) * 1.7 - (u > 0.2 ? (u - 0.2) * 1.6 : 0) + (kin(k)[1] - 6) * 0.1, f = Math.floor(t); p.set(x0 + i, y0 + j, K[Math.max(0, Math.min(3, f + (t - f > 0.35 + dith(i, j) * 0.3 ? 1 : 0)))]); } }
  // And now and then it's gone right across, from this one on to the next.
  if (a.h > 14 && hash(Math.round(X), Math.round(Y), 22) > 0.6) { const X1 = Math.round(X + a.w * 0.42 * -side), Y1 = Math.round(Y - a.h * 0.5), rx = 9 + Math.floor(hash(Math.round(Y), 3, 23) * 5), ry = 7; p.each(X1 - rx, Y1 - ry, rx * 2, ry * 2, (i, j, k) => { if (["clay", "wood"].includes(kin(k)[0]) && !kin(p.get(i, j + 6))[0].match(/leaf|moss|mead|turf/)) return k; const u = (i - X1) / rx, v = (j - Y1) / ry, low = 0.25 + Math.sin(i * 0.7 + X) * 0.22; return u * u + (v < 0 ? v * v : 0) > 1 || v > low ? k : v > low - 0.16 ? K[1] : v > -0.3 ? K[2] : K[3]; }); }
}
const SNOWS = run("blue:7 slate:10 slate:12 stone:12");
const FROSTED = new Uint8Array(256); for (let i = 1; i < 256; i += 1) FROSTED[i] = i; { const to = run("moss:0 moss:1 moss:2 moss:3 moss:4 moss:5"); for (const r of ["mead", "turf", "leaf", "moss"]) for (let n = 0; n < 15; n += 1) { const i = c(`${r}:0`) + n; if (i < 256 && kin(i)[0] === r) FROSTED[i] = to[Math.min(5, Math.floor(n * (r === "moss" ? 0.9 : 0.5)))]; } }

/* ---------- indoors ---------- */
// Walls that follow the squares: cellars and ruins under the ground. A top of blocks, and a front you can see.
function under(room, L, out) {
  const W = room.w * S, H = room.h * S, p = new Plate(W, H), Z = [...String(room.seed || "x")].reduce((a, k) => (a * 31 + k.charCodeAt(0)) % 9973, 7), kind = (x, y) => room.grid[Math.max(0, Math.min(room.h - 1, y))][Math.max(0, Math.min(room.w - 1, x))], field = fields(room, Z), at = (f, x, y) => f[Math.max(0, Math.min(H - 1, y | 0)) * W + Math.max(0, Math.min(W - 1, x | 0))];
  const wall = (x, y) => { const k = kind(x, y); return k === "wall" || k === "edge"; }, water = field((k) => k === "water", 0.18, 12), FL = L.floor;
  slabs(p, 0, 0, W, H, FL, { seed: Z, odd: FL.odd });
  grown(p, L, Z, 0, 0, W, H, (x, y) => !wall(Math.floor(x / S), Math.floor(y / S)));
  const path = room.grid.some((r) => r.includes("path")) && field((k) => k === "path", 0.06, 9);
  if (path) p.light((x, y) => (at(path, x, y) > 0.5 ? 0.8 : 0));
  const wmask = new Uint8Array(W * H), T = run(L.sandy ? "clay:9 clay:4 sea:2 sea:4 sea:5 sea:7 sea:11" : "slate:7 slate:2 blue:1 sea:1 sea:2 sea:4 sea:8");
  p.each(0, 0, W, H, (x, y, k) => { const v = at(water, x, y); if (v < 0.46) return k; if (v < 0.5) return T[0]; wmask[y * W + x] = 1; let b = 0; for (let n = 1; n < 6; n += 1) if (at(water, x, y - n) < 0.5) { b = n; break; } if (b && b < 4) return T[1]; if (b) return T[2]; if (at(water, x, y + 1) < 0.5 || at(water, x + 1, y) < 0.5 || at(water, x - 1, y) < 0.5) return T[6]; const g = hash(x >> 2, y, Z); return g > 0.93 ? T[5] : noise(x / 14, y / 8, Z) > 0.55 ? T[4] : T[3]; });
  // the shade at the foot of the walls
  p.light((x, y) => { const gx = Math.floor(x / S), gy = Math.floor(y / S), v = y % S, u = x % S; if (wall(gx, gy)) return 0; let n = 0; if (wall(gx, gy - 1)) n = Math.max(n, 2 - v / 5); if (wall(gx - 1, gy)) n = Math.max(n, 1.5 - u / 5); if (wall(gx + 1, gy)) n = Math.max(n, 1 - (S - u) / 5); return -n + (noise(x / 90, y / 70, Z + 3) - 0.5) * 1.6; });
  const F = 34, K = L.cap.map(c), dark = c(L.out);
  for (let y = 0; y < room.h; y += 1) for (let x = 0; x < room.w; x += 1) { // tops first
    if (!wall(x, y)) continue; const n = Math.min(...[1, 2, 3].map((d) => ([[d, 0], [-d, 0], [0, d], [0, -d], [d, d], [-d, d]].some(([i, j]) => !wall(x + i, y + j)) ? d : 9)));
    p.each(x * S, y * S, S, S, (i, j) => { const u = i % S, v = j % S, m = (u < 12 ? 0 : 1) + (v < 12 ? 0 : 2), g = hash(x * 2 + (m & 1), y * 2 + (m >> 1), Z + 4), q = noise(i / 40, j / 40, Z + 5) + (n === 1 ? 0.5 : n === 2 ? 0.05 : -0.5); if (q < dith(i, j) * 0.6) return dark; if (u % 12 === 0 || v % 12 === 0) return step(K[0], 0); const t = 1 + (g - 0.5) * 1.2 + (n === 1 ? 0.8 : 0) + (u % 12 === 1 || v % 12 === 1 ? 0.7 : 0); return K[Math.max(1, Math.min(3, Math.floor(t + 0.5)))]; });
  }
  for (let y = 0; y < room.h; y += 1) for (let x = 0; x < room.w; x += 1) if (wall(x, y) && !wall(x, y + 1)) {
    let u = 0; while (u < 2 && wall(x, y - 1 - u)) u += 1; const tall = u ? F : 18, X = x * S, end = (y + 1) * S;
    bricks(p, X, end - tall, S, tall, L.face, { base: end, seed: Z, lit: (i, j) => (end - j) / 40 - 0.3, tall: 8 }); capstones(p, X, end - tall - 7, S, 7, L.cap, Z + y);
    if (!wall(x - 1, y)) p.rect(X, end - tall - 7, 1, tall + 7, c(L.face[0])); if (!wall(x + 1, y)) p.rect(X + S - 1, end - tall - 7, 1, tall + 7, c(L.face[0]));
  }
  planks(p, room, kind); pits(p, room, kind, ["wood:3", "wood:4", "wood:5", "wood:7"].map(c));
  const rows = {}; for (let gy = 0; gy < room.h; gy += 1) for (let gx = 0; gx < room.w; gx += 1) if (kind(gx, gy) === "hide") for (let r = 0; r < 3; r += 1) for (let q = 0; q < 2; q += 1) { const v = hash(gx * 2 + q, gy * 3 + r, Z), bx = gx * 16 + q * 8 + 4 + (r % 2) * 4, by = gy * 16 + 8 + r * 5; (rows[by] ||= []).push([bx, by, Math.floor(v * 3)]); }
  Object.assign(out, { p, rows, wmask, still: [], blades: L.sandy || L === HALLS.cellars ? ["wood:5", "sand:2", "gold:6", "gold:8", "gold:10"] : ["moss:1", "moss:3", "leaf:7", "leaf:9", "leaf:11"] });
}
// What's grown or blown over a floor: moss, sand, straw, in patches with thin edges.
function grown(p, L, Z, x0, y0, w, h, ok) {
  const much = L.moss || (L.sandy ? 0.7 : 0) || (L.straw ? 0.6 : 0) || (L.reef ? 0.5 : 0); if (!much) return;
  const K = L.moss ? (L.leafy ? run("leaf:5 leaf:7 leaf:9 turf:9") : run("moss:2 leaf:5 leaf:7 leaf:8")) : L.sandy ? run("clay:9 clay:10 clay:11 clay:12") : L.straw ? run("gold:6 gold:7 gold:8 gold:9") : run("sea:6 sea:7 sea:8 sea:9");
  p.each(x0, y0, w, h, (x, y, k) => { if (!ok(x, y)) return k; const v = noise(x / 40, y / 30, Z + 20) * 0.7 + noise(x / 11, y / 8, Z + 21) * 0.3 - (1.02 - much * 0.36); if (v < 0 || v * 14 < dith(x, y)) return k; if (L.sandy && (y + Math.round(Math.sin(x / 10) * 2)) % 8 === 0) return K[0]; if (L.straw && hash(x >> 2, y, Z) > 0.7) return K[3]; const n = v * 9 + noise(x / 3, y / 3, Z + 22) * 1.4 - 0.5; return K[Math.max(0, Math.min(3, Math.floor(n)))]; });
}
// One great room with a wall at the back: halls, the palace, the tower, the temples, and people's houses.
function hall(room, L, out) {
  const W = room.w * S, H = room.h * S, p = new Plate(W, H), q = room.shell, { px, py } = q, Z = [...String(room.seed || "x")].reduce((a, k) => (a * 31 + k.charCodeAt(0)) % 9973, 7);
  const a = (1 + px) * S, b = (2 + py) * S, e = (q.w - 1 + px) * S, d = (q.h - 1 + py) * S, BACK = 62, CAP = 11, SIDE = 20, X = (x) => (x + px) * S, Y = (y) => (y + py) * S, look = q.look;
  const kind = (x, y) => (room.grid[y] || [])[x], field = fields(room, Z), inner = (x, y) => x >= a && x < e && y >= b && y < d;
  p.rect(0, 0, W, H, c(L.out));
  // out past the walls, their thickness, thinning into the dark
  { const K = L.cap.map((k) => step(c(k), -2)); p.each(Math.max(0, a - SIDE - 70), Math.max(0, b - BACK - CAP - 70), e - a + SIDE * 2 + 140, d - b + BACK + CAP + 160, (x, y, k) => { const dx = Math.max(a - SIDE - x, 0, x - e - SIDE + 1), dy = Math.max(b - BACK - CAP - y, 0, y - d - 30), r = Math.hypot(dx, dy); if (r <= 0 || r > 66) return k; const row = Math.floor(y / 12), o = x + (row % 2) * 13, n = Math.floor(o / 27), v = 1 - r / 66 + (hash(n, row, Z) - 0.5) * 0.5; if (v < dith(x, y)) return k; return y % 12 === 0 || o % 27 === 0 ? c(L.out) : v > 0.75 ? K[2] : K[1]; }); }
  // floor
  if (L.boards) boards(p, a, b, e - a, d - b, L, Z); else slabs(p, a, b, e - a, d - b, L.floor, { seed: Z, odd: L.floor.odd });
  grown(p, L, Z, a, b, e - a, d - b, inner);
  if (look.startsWith("temple") && q.way) for (const [x, t, f] of q.way) pave(p, look, L, X(x) , Y(t), Y(f));
  for (const [x, y, k] of q.plates || []) plate(p, X(x) + 12, Y(y) + 12, k);
  for (const l of q.wires || []) wire(p, l.map(([x, y]) => [Math.round(X(x) + 12), Math.round(Y(y) + 12)]));
  // water in the floor, square edged
  const water = field((k) => k === "water", 0.05, 9), at = (f, x, y) => f[Math.max(0, Math.min(H - 1, y)) * W + Math.max(0, Math.min(W - 1, x))], wmask = new Uint8Array(W * H), T = { palace: "tile:11", halls: "stone:7" }[look] || L.cap[3];
  const Q = run("ink:1 sea:1 sea:3 sea:4 sea:6 sea:10");
  p.each(a, b, e - a, d - b, (x, y, k) => { const v = at(water, x, y); if (v < 0.36) return k; if (v < 0.5) return v < 0.38 || v > 0.48 ? c(L.floor.joint) : (y > 0 && at(water, x, y + 3) > v ? c(T) : step(c(T), -1)); wmask[y * W + x] = 1; let n = 0; for (let i = 1; i < 7; i += 1) if (at(water, x, y - i) < 0.5) { n = i; break; } if (n && n < 5) return step(c(T), -3); if (n) return Q[1]; const g = hash(x >> 2, y, Z); return at(water, x, y + 1) < 0.5 ? Q[5] : g > 0.93 ? Q[4] : noise(x / 13, y / 7, Z) > 0.58 ? Q[3] : Q[2]; });
  // the carpet
  if (q.carpet && L.cloth) { const [x, w, t, f] = q.carpet; carpet(p, Math.round(X(x)), Y(t), Math.round(w * S), Y(f) - Y(t), L.cloth, { end: q.carpet[4] }); }
  // light: which way it falls, and how it goes off into the corners
  const glow = L.glow, beams = [];
  p.light((x, y) => {
    let v = (noise(x / 100, y / 80, Z + 9) - 0.5) * 1.1 - ((q.panes || []).length && !q.dim ? 0.55 : 0);
    const up2 = y - b, l = x - a, r = e - 1 - x, f = d - 1 - y; v -= up2 < 12 ? 2.2 * (1 - up2 / 12) : 0; v -= l < 9 ? 1.6 * (1 - l / 9) : 0; v -= r < 6 ? 1.1 * (1 - r / 6) : 0;
    const cx = Math.min(l, r) / 60, cy = Math.min(up2, f) / 60; if (cx < 1 && cy < 1) v -= (1 - cx) * (1 - cy) * 2;
    return v;
  }, a, b, e - a, d - b);
  // through each window, a slant of it across the floor
  if (!q.dim) for (const y of q.panes || []) for (const right of [0, 1]) { const y0 = Y(y) - 6, long = glow === "moon" ? 170 : 150; p.each(a, b, e - a, d - b, (x, j, k) => { const u = right ? e - 1 - x : x - a; if (u > long) return k; const v = j - y0 - u * 0.52, wide = 34 + u * 0.1; if (v < 0 || v > wide) return k; const m = v / wide; if (Math.abs(m - 0.5) < 0.035) return k; const s = (1 - u / long) * 1.5 * (v < 3 || v > wide - 3 ? 0.5 : 1); return s > dith(x, j) ? step(glow === "sun" || glow === "day" ? k : k, s > 1 + dith(x, j) ? 2 : 1) : k; }); }
  // ---- the back wall
  bricks(p, a - SIDE, b - BACK, e - a + SIDE * 2, BACK, L.face, { base: b, seed: Z + 1, from: a, lit: (i, j) => (glow === "day" || glow === "sun" ? 0.25 : -0.1) - Math.max(0, 1 - (j - b + BACK) / 10) * 1.2 - Math.max(0, 1 - (b - j) / 7) * 0.7 });
  if (L.boards) { bricks(p, a - SIDE, b - 16, e - a + SIDE * 2, 16, ["wood:2", "wood:4", "wood:5", "wood:6", "wood:8"], { base: b, tall: 16, long: 11, seed: 3 }); p.rect(a - SIDE, b - 18, e - a + SIDE * 2, 3, c("wood:7")).rect(a - SIDE, b - 15, e - a + SIDE * 2, 1, c("wood:2")); } else p.rect(a - SIDE, b - 2, e - a + SIDE * 2, 1, c(L.face[1])).rect(a - SIDE, b - 1, e - a + SIDE * 2, 1, c(L.face[0]));
  capstones(p, a - SIDE, b - BACK - CAP, e - a + SIDE * 2, CAP, L.cap, Z);
  // the sides: the top of the wall going away from you, and its inner face in shade
  for (const right of [0, 1]) { const x0 = right ? e : a - SIDE, in0 = right ? e : a - 7; capside(p, right ? e + 7 : a - SIDE, b - BACK - CAP, SIDE - 7, d - b + BACK + CAP + 6, L.cap, Z + right); p.each(in0, b - BACK - 1, 7, d - b + BACK + 1, (x, y) => { const u = right ? x - in0 : 6 - (x - in0), n = Math.floor((b + 4000 - y) / 8), v = (b + 4000 - y) % 8; if (u === 0 || v === 0) return c(L.face[0]); return c(L.face[hash(n, right, Z) > 0.6 ? 3 : u > 3 ? 2 : 1]); }); void x0; }
  // windows in them
  for (const y of q.panes || []) for (const right of [0, 1]) { const x0 = right ? e : a - 8, y0 = Y(y) - 14, G = { day: run("frost:1 slate:11 slate:9"), sun: run("gold:10 gold:9 gold:7"), moon: run("blue:9 blue:7 blue:5"), green: run("leaf:12 leaf:10 leaf:8"), blue: run("frost:1 frost:0 blue:6") }[glow || "day"]; p.rect(x0 - 1, y0 - 2, 10, 42, c(L.cap[0])).rect(x0, y0 - 1, 8, 40, c(L.cap[3])); p.each(x0 + 2, y0 + 1, 5, 35, (x, j) => { const v = (j - y0) / 36 + (right ? -1 : 1) * (x - x0 - 4) / 14; return (j - y0) % 12 === 0 ? c(L.cap[0]) : v < 0.35 + dith(x, j) * 0.2 ? G[0] : v < 0.7 + dith(x, j) * 0.2 ? G[1] : G[2]; }); p.rect(x0, y0 + 37, 8, 2, c(L.cap[4])); }
  // the wall at the bottom: its top, then its outside going down into the dark
  capstones(p, a - SIDE, d, e - a + SIDE * 2, CAP, L.cap, Z + 5); bricks(p, a - SIDE, d + CAP, e - a + SIDE * 2, 19, L.face, { base: d + CAP + 24, seed: Z + 2, lit: (i, j) => -1.4 - (j - d - CAP) / 14 });
  for (const [x, y] of [[a - SIDE, b - BACK - CAP], [e - 1, b - BACK - CAP], [a - SIDE, d - 7], [e - 1, d - 7]]) corner(p, x, y, L);
  // ---- doors: where you're going, and where you came in
  const flames = [], spots = [];
  for (const o of q.exits) door(p, L, X(o.x), b, o.w * S, { shut: o.shut, garden: look === "palace", look });
  for (const g of q.gaps || []) gap(p, L, g.left ? a : e, Y(g.y), g.h * S, g.left);
  if (q.start !== null) { const w = q.doorW * S, x = Math.round(X(q.start) - w / 2); p.each(x, d, w, CAP + 12, (i, j) => (q.carpet && L.cloth ? (j > d + CAP - 4 && dith(i, j) < (j - d - CAP + 4) / 16 ? c(L.out) : i < x + 1 || i > x + w - 2 ? c(L.cloth[0]) : i < x + 5 && i > x + 2 ? c(L.cloth[4]) : i > x + w - 6 && i < x + w - 3 ? c(L.cloth[4]) : c(L.cloth[1])) : dith(i, j) < (j - d) / 26 ? c(L.out) : (i - x) % 24 === 0 || j === d + 11 ? c(L.floor.joint) : c(L.floor.a[1]))); for (const s of [x - 7, x + w]) { p.rect(s, d - 10, 7, CAP + 16, c(L.cap[0])).rect(s + 1, d - 9, 5, CAP + 4, c(L.cap[2])).rect(s + 1, d - 9, 5, 3, c(L.cap[4])).rect(s + 4, d - 6, 2, CAP + 1, c(L.cap[1])); } }
  // ---- what hangs on the back wall, evenly each side of the way out
  hangings(p, L, q, { a, b, e, X, flames, spots, Z, look });
  for (const [x, y, r] of spots) p.each(x - r, y - r, r * 2, r * 2, (i, j, k) => { const s = 1 - Math.hypot(i - x, (j - y) * 1.15) / r; return s > 0 && s * 1.5 > dith(i, j) ? (s > 0.45 ? step(WARM[k], 1) : WARM[k]) : k; });
  for (const f of flames) p.put("sconce", f[0], f[1]);
  if (L.leafy) ivy(p, { a, b, e, d, q, X, Z }); if (L.reef) reef(p, { a, b, e, d, q, X, Y, Z });
  planks(p, room, (x, y) => kind(x, y));
  const rows = {}; for (let gy = 0; gy < room.h; gy += 1) for (let gx = 0; gx < room.w; gx += 1) if (kind(gx, gy) === "hide") for (let r = 0; r < 3; r += 1) for (let i = 0; i < 2; i += 1) { const v = hash(gx * 2 + i, gy * 3 + r, Z); (rows[gy * 16 + 8 + r * 5] ||= []).push([gx * 16 + i * 8 + 4 + (r % 2) * 4, gy * 16 + 8 + r * 5, Math.floor(v * 3)]); }
  Object.assign(out, { p, rows, wmask, still: [], flames: flames.map(([x, y]) => [x / 1.5, y / 1.5]), blades: ["moss:1", "moss:3", "leaf:7", "leaf:9", "leaf:11"] });
  void beams; void kindly;
}
function boards(p, x, y, w, h, L, Z) { const K = L.floor.a.map(c), J = c(L.floor.joint); p.each(x, y, w, h, (i, j) => { const n = Math.floor(j / 8), v = j % 8, o = i + n * 37, m = Math.floor(o / 71), g = hash(m, n, Z); if (v === 7 || o % 71 === 0) return J; const t = 0.6 + g * 1.7 + (v === 0 ? 0.8 : v === 6 ? -0.6 : 0) + (noise(i / 14, j * 1.3, Z) - 0.5) * 1.2; return K[Math.max(0, Math.min(3, Math.floor(t)))]; }); }
function corner(p, x, y, L) { const K = L.cap.map(c); p.rect(x - 1, y - 2, 23, 21, K[0]); p.each(x, y - 1, 21, 19, (i, j) => { const u = i - x, v = j - y + 1, rim = Math.min(u, 20 - u, v, 18 - v); if (rim < 5) return rim === 4 ? K[0] : u < 5 || v < 5 ? (rim === 0 ? K[4] : K[3]) : K[2]; return step(K[1], -1 - (dith(i, j) > 0.6 ? 1 : 0)); }); }
// The way out in the far wall: steps going up into the dark, or the garden doors standing open, or a gate that's shut.
export function door(p, L, x, foot, w, { shut, garden, look } = {}) {
  const K = L.cap.map(c), F = L.face.map(c), tall = 50;
  p.rect(x - 9, foot - tall - 6, w + 18, tall + 6, K[0]);
  for (const s of [0, 1]) for (let j = 0, n = 0; j < tall; j += 10, n += 1) { const y = foot - 10 - j, long = n % 2 ? 8 : 6, i = s ? x + w : x - long; p.rect(i, y + 1, long, 9, K[2]).rect(i, y + 1, long, 1, K[4]).rect(i, y + 1, 1, 9, K[3]).rect(i, y + 9, long, 1, K[1]); }
  for (let i = 0, n = 0; i < w + 16; i += 11, n += 1) { const m = Math.min(11, w + 16 - i); p.rect(x - 8 + i, foot - tall - 5, m - 1, 8, K[3]).rect(x - 8 + i, foot - tall - 5, m - 1, 2, K[4]).rect(x - 8 + i, foot - tall + 2, m - 1, 1, K[1]); }
  { const m = x + (w >> 1); p.rect(m - 6, foot - tall - 8, 12, 12, K[0]).rect(m - 5, foot - tall - 7, 10, 10, K[3]).rect(m - 5, foot - tall - 7, 10, 2, K[4]).rect(m - 2, foot - tall - 4, 4, 4, c("gold:7")); }
  const top = foot - tall + 4, H = tall - 4;
  if (garden) {
    p.each(x, top, w, H, (i, j) => { const v = j - top, u = i - x - w / 2 + 0.5, hedge = 20 + Math.round(Math.abs(Math.sin(i / 7)) * 3), road = Math.abs(u) < 6 + (v - 26) * 0.45; if (v < hedge) return v < hedge - 9 - dith(i, j) * 4 ? c("blue:9") : c("slate:12"); if (v < 28) return dith(i, j) < 0.4 ? c("mead:4") : c("mead:3"); return road ? (hash(i >> 1, j, 3) > 0.8 ? c("putty:8") : c("putty:10")) : (i + j * 2) % 7 ? c("turf:10") : c("turf:8"); });
    for (const s of [0, 1]) { const q = s ? x + w - 9 : x; p.rect(q, top, 9, H, c("wood:0")).rect(q + 1, top, 7, H, c("wood:5")); for (const i of [3, 6]) p.rect(q + i, top, 1, H, c("wood:3")); p.rect(q + 1, top, 1, H, c("wood:8")); for (const j of [6, 22, 38]) p.rect(q + 1, top + j, 7, 2, c("slate:3")).rect(q + 3, top + j, 1, 1, c("slate:8")); p.rect(s ? q + 1 : q + 6, top + 26, 2, 4, c("gold:8")); }
    p.each(x + 9, foot - 3, w - 18, 3, (i, j, k) => step(k, 1)); return;
  }
  if (shut) { p.rect(x, top, w, H, c("ink:0")); for (let i = 3; i < w; i += 8) { p.rect(x + i, top, 4, H, c("ink:2")).rect(x + i, top, 3, H, c("slate:5")).rect(x + i, top, 1, H, c("slate:8")); for (let j = 0; j < 3; j += 1) p.rect(x + i + 1, foot - j - 1, 1, 1, c("slate:9")); } for (const j of [8, 26]) p.rect(x, top + j, w, 4, c("ink:2")).rect(x, top + j, w, 3, c("slate:6")).rect(x, top + j, w, 1, c("slate:9")); return; }
  stairs(p, x, top, w, H, [F[0], step(F[1], -1), F[1], F[2], F[3], F[4]], K);
  void look;
}
// A dark arch, and steps going up through it: five of them, each narrower and dimmer than the last, with the walls stepping in beside them.
// lit: there's daylight at the top of them.
export function stairs(p, x, top, w, H, F, K, { lit = false } = {}) {
  const foot = top + H, mid = x + w / 2, R = Math.min(15, w * 0.36), black = c("ink:0"), D = [step(F[0], -1), F[0], F[1]];
  const over = (i) => { const u = Math.max(0, Math.abs(i + 0.5 - mid) - (w / 2 - R)); return top + Math.round(R * 0.8 * (1 - Math.sqrt(Math.max(0, 1 - (u / R) ** 2)))); };
  p.each(x, top, w, H, (i, j, k) => { const o = over(i); if (j < o) return step(K[2], -1); if (j < o + 2) return K[0]; return black; });
  let y = foot; const n = 5, ins = (q) => Math.round(q * w * 0.052 + (q ? 1 : 0)), rise = [7, 7, 6, 5, 5], C = lit ? [2, 3, 3, 4, 4] : [4, 3, 2, 1, 0];
  for (let q = 0; q < n; q += 1) { // the walls each side of a step come in with it, as high as the arch lets them
    const a = x + ins(q), b = x + w - ins(q), h = rise[q], t = q < 3 ? 3 : 2, f = F[Math.max(1, Math.min(5, C[q]))], next = ins(q + 1);
    for (const s of [0, 1]) for (let i = 0; i < next - ins(q); i += 1) { const X = s ? b - 1 - i : a + i, o = over(X) + 2; for (let j = o; j < y; j += 1) { const g = (y - j) % 9 === 0 || (i === 0 && q > 0); p.set(X, j, g ? D[0] : j < o + 9 + q * 4 ? (dith(X, j) < (j - o) / (9 + q * 4) ? D[1] : black) : s || q > 2 ? D[1] : dith(X, j) < 0.5 - q * 0.12 ? D[2] : D[1]); } }
    const l = a + (next - ins(q)), r = b - (next - ins(q)); y -= h;
    p.each(l, y, r - l, h, (i, j) => { const v = j - y, u = (i - l) / (r - l); if (v === 0) return step(f, lit || q < 3 ? 2 : 1); if (v < t) return hash(i >> 2, j, 7) > 0.86 ? f : step(f, u < 0.62 + dith(i, j) * 0.2 ? 1 : 0); if (v === t) return step(f, -1); if (v === h - 1) return step(F[0], -1); return (i - l + q * 11) % 23 === 0 ? F[0] : step(f, -2); });
  }
  if (lit) p.each(x + ins(n), top + 2, w - ins(n) * 2, y - top - 2, (i, j, k) => (j < over(i) + 2 ? k : (j - over(i)) / (y - top) > 0.3 - dith(i, j) * 0.3 ? c("sand:9") : c("sand:6")));
  else p.each(x + ins(n), y - 6, w - ins(n) * 2, 6, (i, j, k) => (dith(i, j) < (j - y + 6) / 12 ? D[0] : k));
}
// The ways out that aren't in a hall's back wall: the stair out of a cellar, with a rail and the day coming down it, and the hole in the rock at the end of a cave, with bars in it till it's opened.
export function wayOut(kind, w, shut) {
  const W = w * S + 28, x = 14, H = 74, foot = H - 1, p = new Plate(W, H);
  if (kind === "cave") {
    const T = run("slate:1 slate:3 slate:5 slate:7 slate:9"), w0 = w * S, mid = W / 2, tall = 54, R = w0 / 2;
    const inside = (i, j, g = 0) => { const u = Math.abs(i + 0.5 - mid) / (R + g), v = (foot - j) / (tall + g), z = u ** 2.6 + v ** 2.6 + (noise(i / 5, j / 5, 4) - 0.5) * 0.12; return z < 1; };
    p.each(0, 0, W, H, (i, j) => { if (inside(i, j)) { const v = (foot - j) / tall, u = Math.abs(i + 0.5 - mid) / R, q = Math.hypot(u * 1.15, (v - 0.36) * 1.5); return q + (dith(i, j) - 0.5) * 0.3 < 0.14 ? c("slate:5") : q + (dith(i, j) - 0.5) * 0.34 < 0.38 ? c("slate:3") : q + (dith(i, j) - 0.5) * 0.3 < 0.7 ? c("slate:1") : c("ink:0"); } return 0; });
    if (shut) { for (let i = x + 3; i < x + w0 - 3; i += 8) for (let j = 8; j < foot; j += 1) if (inside(i + 1, j)) p.rect(i, j, 4, 1, c("ink:0")).rect(i, j, 3, 1, c("slate:4")).rect(i, j, 1, 1, c("slate:9")); for (const j of [foot - 32, foot - 12]) for (let i = x; i < x + w0; i += 1) if (inside(i, j, 2)) p.rect(i, j, 1, 4, c("ink:0")).rect(i, j, 1, 3, c("slate:5")).rect(i, j, 1, 1, c("slate:9")); p.rect(x, foot - 1, w0, 2, c("ink:0")); }
    // one arch round it, of stones that fit: wide at the outside, narrow at the hole, lit from above on the left, and nothing over the bars
    p.each(0, 0, W, H, (i, j, k) => {
      if (inside(i, j, 0)) return j < foot && !inside(i, j - 3) && inside(i, j) && !shut ? c("ink:0") : k; const du = i + 0.5 - mid, straight = j > foot - tall * 0.42, y0 = foot - tall * 0.42;
      if (!inside(i, j, 11)) return 0; if (inside(i, j, 1) || !inside(i, j, 10)) return T[0];
      const a = straight ? 0 : Math.atan2(y0 - j, Math.abs(du) * 0.86) / (Math.PI / 2), n = straight ? 20 + Math.floor((foot - j) / 12) : Math.floor(a * 3.5 + 0.0001), e = straight ? (foot - j) % 12 : (a * 3.5 - n) * 12; if (e < 1) return T[0];
      const t = 2.4 - (du / R) * 0.7 + (e > 9 ? 0.9 : e < 3 ? -0.6 : 0) + (hash(n, du < 0 ? 1 : 2, 6) - 0.5) * 0.9 + (noise(i / 4, j / 4, 3) - 0.5) * 0.7, f = Math.floor(t); return T[Math.max(1, Math.min(4, f + (t - f > dith(i, j) ? 1 : 0)))]; });
    return p.canvas();
  }
  const L = HALLS.cellars, F = [c("slate:1"), ...run("slate:3 slate:5 slate:6 slate:8 slate:10")], K = L.cap.map(c), w0 = w * S, top = foot - 56;
  bricks(p, x - 9, top - 8, w0 + 18, foot - top + 8, L.face, { base: foot, seed: 12, tall: 8, lit: () => 0.3 });
  p.rect(x - 1, top - 1, w0 + 2, foot - top + 1, c("ink:0")); for (let i = 0; i < w0 + 18; i += 11) { const m = Math.min(11, w0 + 18 - i); p.rect(x - 9 + i, top - 9, m, 9, K[0]).rect(x - 9 + i, top - 8, m - 1, 7, K[3]).rect(x - 9 + i, top - 8, m - 1, 2, K[4]).rect(x - 9 + i, top - 2, m - 1, 1, K[1]); }
  stairs(p, x, top, w0, 56, F, K, { lit: true });
  for (const s of [0, 1]) { const at = (q) => (s ? x + w0 - 5 - q : x + 2 + q); for (let q = 0; q < 12; q += 1) { const y = foot - 21 - q * 2; p.rect(at(q), y, 3, 4, c("wood:1")).rect(at(q), y, 3, 2, c("wood:7")).rect(at(q), y, 3, 1, c("wood:9")); } for (const q of [0, 6, 11]) { const y = foot - 21 - q * 2; p.rect(at(q) - 1, y - 2, 5, q ? 14 : 23, c("wood:1")).rect(at(q), y - 1, 3, q ? 12 : 21, c("wood:5")).rect(at(q), y - 1, 1, q ? 12 : 21, c("wood:8")); } }
  return p.canvas();
}
// A gap in the side wall with the floor going on through it.
function gap(p, L, edge, y, h, left) {
  const K = L.cap.map(c), w = 26, x = left ? edge - w : edge;
  p.each(x, y, w, h, (i, j) => { const far = left ? x + w - i : i - x + 1; return far / 26 > 0.35 + dith(i, j) * 0.65 ? c(L.out) : (j - y) % 24 === 0 ? c(L.floor.joint) : step(c(L.floor.a[1]), -1 - Math.floor(far / 9)); });
  bricks(p, x, y - 22, w, 22, L.face, { base: y, seed: 9, lit: () => -0.6 }); capstones(p, x, y - 30, w, 8, L.cap, 4); p.rect(x, y + h, w, 5, K[2]).rect(x, y + h, w, 1, K[4]).rect(x, y + h + 5, w, 1, K[0]);
}
// Torches, banners and the like, in pairs.
function hangings(p, L, q, { a, b, e, X, flames, spots, look }) {
  const main = q.exits[0], m = main ? X(main.x) + (main.w * S) / 2 : (a + e) / 2, clear = (x, by) => x - by > a + 2 && x + by < e - 2 && q.exits.every((o) => x + by < X(o.x) - 10 || x - by > X(o.x) + o.w * S + 10) && (q.windows || []).every((w) => Math.abs(X(w) + 12 - x) > by + 16) && (q.tall || []).every(([l, r]) => x + by < X(l) || x - by > X(r));
  for (const w of q.windows || []) p.put(`window-${L.glow === "moon" ? "night" : "day"}`, X(w) + 12, b - 8);
  if (q.dim && !L.plates) return;
  const half = main ? (main.w * S) / 2 : 0, first = half + 26;
  if (look === "palace" && main) for (const s of [-1, 1]) { flames.push([Math.round(m + s * (half + 17)), b - 30]); spots.push([Math.round(m + s * (half + 17)), b - 32, 38]); }
  for (const s of [-1, 1]) for (let n = 0, x = m + s * first; n < 9; n += 1, x += s * 34) {
    const k = Math.round(x);
    if (n % 2 === 0 && L.cloth && !L.boards) { if (clear(k, 6)) { flames.push([k, b - 30]); spots.push([k, b - 36, 34]); } }
    else if (L.banner && clear(k, 13)) p.put(L.banner, k, b - 10);
    else if (look === "temple-desert" && clear(k, 12)) p.put("sundisc", k, b - 18); else if (look === "temple-field" && clear(k, 12)) p.put(n % 4 === 1 ? "shield-red" : "shield-blue", k, b - 18); else if (look === "temple-wardens" && clear(k, 13)) p.put("panel", k, b - 14);
  }
}
function ivy(p, { a, b, e, d, q, X, Z }) {
  const K = run("moss:0 mead:0 mead:2 mead:4 turf:7 turf:9"), leaf = (x, y, r, s) => { for (let n = 0; n < r * r * 0.5; n += 1) { const u = hash(n, s, 1) * 6.28, v = Math.sqrt(hash(s, n, 2)) * r, i = Math.round(x + Math.cos(u) * v), j = Math.round(y + Math.sin(u) * v * 0.8), t = 2 + Math.floor(hash(n, s, 3) * 3 - (j - y) / r); p.rect(i - 1, j, 3, 2, K[Math.max(1, Math.min(5, t))]); p.set(i, j + 2, K[0]); } };
  const vine = (x, y, long, s) => { let i = x; for (let j = 0; j < long; j += 1) { i += (hash(j >> 2, s, 4) - 0.5) * 1.4 + Math.sin(j / 9 + s) * 0.3; const k = Math.round(i); p.set(k - 1, y + j, K[0]); p.set(k, y + j, c("wood:4")); p.set(k + 1, y + j, c("wood:6")); if (j % 6 === 3) { p.rect(k + (j % 12 === 3 ? 2 : -4), y + j, 3, 2, K[4]); p.set(k + (j % 12 === 3 ? 3 : -3), y + j + 2, K[1]); } } };
  for (let i = 0; i * 31 < e - a; i += 1) { const x = a + 10 + i * 31 + hash(i, 1, Z) * 16; if (q.exits.some((o) => x > X(o.x) - 18 && x < X(o.x) + o.w * S + 18)) continue; vine(x, b - 66, 26 + hash(i, 2, Z) * 34, i); if (hash(i, 3, Z) > 0.3) leaf(x, b - 64 + hash(i, 4, Z) * 8, 11, i + 9); }
  for (let i = 0; i < (d - b) / 52; i += 1) for (const r of [0, 1]) if (hash(i, r, Z + 6) > 0.35) { const x = r ? e + 5 : a - 5, y = b + 14 + i * 52 + hash(i, r, 7) * 20; vine(x, y, 34, i * 2 + r + 40); leaf(x + (r ? -3 : 3), y, 9 + hash(i, r, 8) * 5, i * 2 + r + 60); }
}
function reef(p, { a, b, e, d, q, X, Y, Z }) {
  for (let i = 0; i * 24 < e - a; i += 1) { const x = a + 12 + i * 24; if (q.exits.some((o) => x > X(o.x) - 16 && x < X(o.x) + o.w * S + 16)) continue; p.put(["shell-pink", "shell-white", "starfish"][i % 3], x, b - 44 + (i % 2) * 11); }
  for (let i = 0; i < (d - b) / 60; i += 1) for (const r of [0, 1]) { if (hash(i, r, Z + 81) < 0.35) continue; const x = r ? e - 9 : a + 9, y = Math.round(b + 40 + i * 60 + hash(i, r, 82) * 20); if ((q.busy || []).some(([m, n]) => Math.abs(X(m) + 12 - x) < 40 && Math.abs(Y(n) + S - y) < 44)) continue; p.put(i % 2 ? "coral-pink" : "coral-plum", x, y, { flip: !!r }); }
}
// Where a Warden stands, and the light let into the floor from there to the way up.
function plate(p, x, y) { p.each(x - 26, y - 17, 53, 35, (i, j, k) => { const u = Math.abs(i - x) / 26, v = Math.abs(j - y) / 17, r = Math.max(u, v, (u + v) / 1.42); return r > 1 ? k : r > 0.94 ? c("ink:0") : r > 0.82 ? c(j < y ? "slate:9" : "slate:7") : r > 0.64 ? c("slate:2") : r > 0.55 ? c("blue:6") : c(noise(i / 6, j / 4, 3) > 0.5 ? "slate:6" : "slate:5"); }); }
function wire(p, l) { for (const [g, k] of [[3, "ink:0"], [2, "slate:3"], [1, "blue:4"]]) for (let n = 0; n + 1 < l.length; n += 1) { const [[u, v], [m, q]] = [l[n], l[n + 1]]; p.rect(Math.min(u, m) - g, Math.min(v, q) - g, Math.abs(m - u) + g * 2, Math.abs(q - v) + g * 2, c(k)); } }

/* ---------- the castle garden ---------- */
function garden(room, L, out) {
  outdoors({ ...room, grid: room.grid.map((r) => r.map((k) => (k === "path" ? "floor" : k))) }, L, out);
  const { p } = out, q = room.garden, W = room.w * S, [cx, top, end, l, r, fy] = [q.cx, q.top, q.end, q.l, q.r, q.fy].map((v) => Math.round(v * S)), RX = 112, RY = 94, G = run("turf:8 turf:9 turf:10 turf:11"), T = run("putty:3 putty:5 putty:7 putty:8 putty:10"), Z = 5;
  p.each(l, top, r - l, end - top, (x, y, k) => {
    const dx = x + 0.5 - cx, ax = Math.abs(dx), dy = y + 0.5 - fy, z = Math.sqrt((dx / RX) ** 2 + (dy / RY) ** 2);
    if (ax >= 36 && z >= 1) { const n = Math.floor((ax - 36) / S) % 2, by = z < 1.05 || ax < 39, g = (x + y * 2) % 7 === 0; if (by) return c("mead:4"); return g ? G[n] : G[n + 1]; }
    const rim = z >= 1 ? 36 - ax : ax < 36 ? 14 : (1 - z) * 98; if (rim < 2) return T[0]; if (rim < 6) return rim < 3.4 ? T[4] : T[3]; if (rim < 7.4) return T[1];
    let u, v, row, col; if (z < 1) { const R = (1 - z) * 98; row = Math.floor(R / 16); v = R - row * 16; const n = Math.max(8, Math.round((98 - row * 16) * 0.32)), t = (Math.atan2(dy / RY, dx / RX) / 6.2832 + 1.5) * n + (row % 2) * 0.5; col = Math.floor(t); u = (t - col) * ((98 - row * 16) * 6.28) / n; } else { row = Math.floor((y - top) / 16); v = (y - top) % 16; const o = x - Math.floor(cx) + 400 + (row % 2) * 11; col = Math.floor(o / 22); u = o % 22; }
    if (v < 1.2 || u < 1.2) return hash(x, y, 3) > 0.9 ? c("leaf:8") : T[1]; const g = hash(col + 60, row, z < 1 ? 7 : 5), t = 1.8 + g * 1.5 + (v < 2.6 ? 0.8 : 0) + (noise(x / 5, y / 4, 4) - 0.5) * 1.2, f = Math.floor(t); void k; return T[Math.max(1, Math.min(4, f + (t - f > dith(x, y) ? 1 : 0)))];
  });
  // tall hedges, clipped square: a pale top, a deep front
  const hedge = (x, y, w, h, face) => { const K = run("moss:0 mead:1 mead:2 mead:4 mead:6 turf:8 turf:10"); p.each(x, y, w, h, (i, j) => { const u = i - x, v = j - y, e = Math.min(u, w - 1 - u, v, h - 1 - v); if (e === 0) return K[0]; const topS = v < h - face, row = Math.floor(v / 5), o = i + (row % 2) * 4 + Math.floor(hash(row, 1, 3) * 3), n = Math.floor(o / 8), a = (o % 8) - 3.5, d = (v % 5) - 2, s = 1 - (a * a) / 16 - (d * d) / 7; let t = (topS ? 4.3 : 2.4 - (v - h + face) / face) + (hash(n, row, 9) - 0.5) * 1 + (s > 0.45 ? 0.6 : s < -0.1 ? -1.1 : 0); if (topS && v < 3) t += 0.9; if (topS && h - face - v < 3) t += 0.8; if (!topS && v - h + face < 2) t -= 0.9; const f = Math.floor(t); return K[Math.max(1, Math.min(6, f + (t - f > dith(i, j) ? 1 : 0)))]; }); };
  const wide = 36; p.light((x, y) => (x < l + wide + 14 ? -(1 - (x - l - wide) / 14) * 2 : 0), l + wide, top, 14, end - top);
  for (const x of [l, r - wide]) hedge(x, top - 14, wide, end - top + 20, 0);
  const gy = top + S * 2 + 6, half = cx - 38 - l; for (const x of [l, cx + 38]) { hedge(Math.round(x), gy - 72, Math.round(half), 72, 34); p.light((i, j) => (dith(i, j) > (j - gy) / 9 ? -2 : 0), Math.round(x), gy, Math.round(half), 9); }
  // behind you, the front of the castle: notches, the walk behind them, and the slates below
  const K = HALLS.palace.cap; p.rect(0, end, W, room.h * S - end, c(HALLS.palace.face[0]));
  for (let x = Math.round(cx) % 27 - 27; x < W; x += 27) { capstones(p, x + 4, end - 4, 18, 14, K, x, 18); }
  capstones(p, 0, end + 10, W, 9, K, 7); bricks(p, 0, end + 19, W, 26, HALLS.palace.cap, { base: end + 45, seed: 4, lit: (i, j) => -0.8 + (j - end - 19) / 26 }); capstones(p, 0, end + 45, W, 9, K, 8);
  tilesDown(p, 0, end + 54, W, room.h * S - end - 54);
  gatehouse(p, Math.round(cx), end, K);
  for (const s of [-1, 1]) p.put("spire-top", cx + s * 72, end + 82);
}
// The top of the gate you came out of, from behind and above: a tower each side, a walk between them with notches, the arch's crown under it, two steps and the carpet running out.
function gatehouse(p, cx, end, T) {
  const K = T.map(c), y0 = end - 8, w = 116, x0 = cx - (w >> 1);
  // the shade it lies in, the two steps, and the carpet over them
  p.light((x, y) => (dith(x, y) < 1 - (y0 - y) / 9 ? -1 : 0), x0 + 8, y0 - 9, w - 16, 9);
  for (const [q, m] of [[0, 78], [1, 70]]) { const y = y0 - 18 + q * 9; p.rect(cx - (m >> 1) - 1, y - 1, m + 2, 11, K[0]); capstones(p, cx - (m >> 1), y, m, 5, T, 4 + q, 15); p.rect(cx - (m >> 1), y + 5, m, 4, K[1]); }
  carpet(p, cx - 22, y0 - 42, 44, 42, HALLS.palace.cloth); for (const y of [y0 - 14, y0 - 5]) p.each(cx - 22, y, 44, 4, (i, j, k) => step(k, -2)); p.each(cx - 22, y0 - 42, 44, 3, (i, j, k) => (j === y0 - 42 && (i & 1) ? c("putty:8") : j < y0 - 40 ? c("gold:7") : k));
  // the walk over it
  p.rect(x0, y0, w, end - y0 + 46, K[0]); slabs(p, x0 + 1, y0 + 9, w - 2, 18, { a: ["tile:7", "tile:8", "tile:9", "tile:10"], b: ["tile:8", "tile:9", "tile:9", "tile:10"], joint: "tile:5" }, { seed: 14 });
  p.light((x, y) => (y < y0 + 13 ? -2 : 0), x0 + 1, y0 + 9, w - 2, 5);
  for (let x = x0 + 24; x < x0 + w - 24; x += 17) { p.rect(x - 1, y0 - 5, 13, 15, K[0]); capstones(p, x, y0 - 4, 11, 7, T, x, 12); p.rect(x, y0 + 3, 11, 6, K[1]); }
  capstones(p, x0 + 1, y0 + 27, w - 2, 9, T, 3, 15); bricks(p, x0 + 1, y0 + 36, w - 2, 44, T, { base: y0 + 80, seed: 6, lit: (i, j) => -0.6 - (j - y0 - 36) / 40 });
  // the arch, dark, with its stones round it
  const R = 25, ay = y0 + 70; p.each(cx - R - 8, y0 + 40, R * 2 + 16, 40, (i, j, k) => { const u = i + 0.5 - cx, v = Math.max(0, ay - j), r = Math.hypot(u, v); if (r < R - 1) { const e = Math.abs(u) < 17; return e && j > ay + 2 - Math.sqrt(Math.max(0, 289 - u * u)) * 0.75 ? ((i - cx + 60) % 7 === 0 ? c("wood:1") : c("wood:4")) : c("ink:0"); } if (r > R + 7) return k; const a = Math.floor((v ? Math.atan2(v, u) : u > 0 ? -(j - ay) / R : 3.14 + (j - ay) / R) * 4.4 + 20), b = Math.floor((Math.atan2(v, u + 1) || 0) * 4.4 + 20); return r > R + 6 || r < R || (v && a !== b) ? K[0] : r > R + 4 && u < 14 ? K[4] : u > 10 ? K[2] : K[3]; });
  // and a tower at each end
  for (const s of [-1, 1]) { const x = cx + s * 57, r = 15; p.each(x - r - 2, y0 - 12, r * 2 + 5, end - y0 + 60, (i, j, k) => { const u = (i - x) / r, d = u * u + ((j - y0 + 1) / (r * 0.62)) ** 2; if (Math.abs(u) > 1.03) return k; if (d < 1) { if (d > 0.86) return K[0]; if (d > 0.5) { const n = Math.floor((Math.atan2((j - y0 + 1) / 0.62, i - x) + 3.2) * 2.6); return n % 2 ? K[4] : K[2]; } return j < y0 - 3 ? K[1] : K[2]; } if (j < y0) return k; const row = Math.floor((j - y0) / 9), o = Math.asin(Math.max(-1, Math.min(1, u))) * 11 + (row % 2) * 4 + 40, t = 3 - u * 1.4 + (hash(Math.floor(o / 9), row, 5) - 0.5) - (j - y0) / 60; if (Math.abs(u) > 0.97 || (j - y0) % 9 === 0 || o % 9 < 0.8) return K[0]; const f = Math.floor(t); return K[Math.max(1, Math.min(4, f + (t - f > dith(i, j) ? 1 : 0)))]; }); p.each(x - 3, y0 + 22, 6, 13, (i, j) => (i === x - 3 || j === y0 + 22 ? K[1] : c("ink:0"))); }
}
// Blue slates, each course over the one below.
export function tilesDown(p, x, y, w, h, T = "blue") { const K = run(`${T}:0 ${T}:2 ${T}:4 ${T}:5 ${T}:6 ${T}:8`); p.each(x, y, w, h, (i, j) => { const row = Math.floor((j - y) / 11), v = (j - y) % 11, o = i + (row % 2) * 7 + 700, u = o % 14, g = hash(Math.floor(o / 14), row, 9); if (v === 10 || (v === 9 && (u < 1 || u > 12)) || u === 0) return K[0]; const t = 2.2 + (g - 0.5) * 1.4 + (v < 2 ? 1 : -v * 0.09), f = Math.floor(t); return K[Math.max(1, Math.min(5, f + (t - f > dith(i, j) ? 1 : 0)))]; }); }

/* ---------- all of it ---------- */
export function painted(room) {
  const out = {}, look = room.area; let L;
  if (room.shell) hall(room, HALLS[look] || HALLS.halls, out);
  else if ((L = LANDS[look])) { if (room.garden) garden(room, L, out); else outdoors(room, L, out); }
  else under(room, HALLS[look] || HALLS.cellars, out);
  const { p, wmask } = out, { w: W, h: H } = p, glints = [];
  // Where the water catches the light, in groups with quiet between.
  for (let y = 8; y < H - 2; y += 1) for (let x = 8; x < W - 9; x += 1) { if (!wmask[y * W + x] || hash(x, y, 91) > 0.022) continue; if (Math.sin(x * 0.029 + y * 0.014 + 2) + Math.sin(y * 0.058 - x * 0.011) < 0.5) continue; let ok = 1; for (let n = -7; n <= 8 && ok; n += 1) if (!wmask[y * W + x + n] || !wmask[(y - 7) * W + x + n] || !wmask[(y + 1) * W + x + n]) ok = 0; if (ok) glints.push([x / 1.5, y / 1.5, noise(x / 5, y / 5, 7) * 6.3]); }
  return { d: p.rgba(), W, H, rows: out.rows, glints, still: out.still || [], flames: out.flames || [], pools: out.pools || [], blades: out.blades };
}
