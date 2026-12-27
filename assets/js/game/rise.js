/*
  The Long Road to Dawnspire: whatever you go up. The edge of an upper
  floor and the stairs through it, old walls you can walk along, and
  bridges in the trees. A square at a time, twenty-four dots to a side,
  painted on a strip that's kept (mapview.js). The light's from the top left.
*/
import { S, Plate, ink, run, bricks, slabs, step, dith, hash, noise, css } from "./tiles.js?v=k3";
import { HALLS, capstones } from "./land.js?v=k3";

const c = (k) => ink(k), look = (p) => HALLS[p.look] || HALLS.halls;
export const UP = 18; // how high up the top of a wall or a bridge is
const at = (p, x, y) => (p.t[y] || [])[x];
// A box with a pale top and left, dark at the right and under.
const block = (q, x, y, w, h, T) => q.rect(x, y, w, h, T[0]).rect(x + 1, y + 1, w - 2, h - 2, T[2]).rect(x + 1, y + 1, w - 2, 1, T[4]).rect(x + 1, y + 1, 1, h - 2, T[3]).rect(x + w - 2, y + 2, 1, h - 3, T[1]);

// The front of an upper floor: a rail along the top to lean on, then brick down to the lower one.
export function ledge(q, a, b, p, x, y) {
  const L = look(p), K = L.cap.map(c), up = at(p, x, y - 1) === "K", down = at(p, x, y + 1) === "K", foot = b + (down ? 48 : 24);
  bricks(q, a, b, S, S, L.face, { base: foot, seed: 7, from: -x * S + a, lit: (i, j) => (foot - j) / 60 - 0.35 });
  if (!up) { // balusters, with the floor behind showing between them
    q.rect(a, b - 12, S, 1, K[0]).rect(a, b - 11, S, 4, K[3]).rect(a, b - 11, S, 1, K[4]).rect(a, b - 8, S, 1, K[1]).rect(a, b - 7, S, 1, K[0]);
    for (let i = 0; i < S; i += 6) q.rect(a + i + 1, b - 6, 4, 7, K[0]).rect(a + i + 2, b - 6, 2, 7, K[3]).rect(a + i + 2, b - 6, 1, 7, K[4]).rect(a + i + 1, b - 4, 4, 2, K[2]);
    q.rect(a, b, S, 5, K[3]).rect(a, b, S, 1, K[4]).rect(a, b + 4, S, 1, K[1]).rect(a, b + 5, S, 1, K[0]); q.light((i, j) => (j < b + 9 ? -1.4 + (j - b - 6) * 0.3 : 0), a, b + 6, S, 4);
  }
  if (!down) { q.rect(a, b + 17, S, 7, K[1]).rect(a, b + 17, S, 1, K[3]).rect(a, b + 23, S, 1, K[0]); q.shadow?.(a, b); }
}
// Stairs up through it, with the carpet over them in a hall and the stone worn pale in a temple, and a rail each side.
export function flight(q, a, b, p, x, y) {
  const L = look(p), K = L.cap.map(c), R = (L.cloth || ["red:2", "red:4", "red:5", "gold:4", "gold:6", "gold:8"]).map(c), temple = p.look.startsWith("temple-");
  let l = 0, r = 0; while (at(p, x - l - 1, y) === "I") l += 1; while (at(p, x + r + 1, y) === "I") r += 1;
  const first = at(p, x, y - 1) !== "I", last = at(p, x, y + 1) !== "I", top = first ? b - 6 : b, end = last ? b + S + 3 : b + S, mid = a + ((r - l + 1) * S) / 2;
  q.each(a, top, S, end - top, (i, j) => {
    const v = ((j - b + 48) % 6), u = Math.abs(i + 0.5 - mid), t = ((j - b) + (first ? 0 : 24)) / 60;
    if (!temple && u < 24) { const e = 24 - u; return v === 5 ? c(L.cloth ? L.cloth[0] : "red:1") : e < 1 ? R[0] : e < 4 && e > 2 ? (v < 3 ? R[4] : R[3]) : v === 0 ? step(R[2], 1) : v < 3 ? R[2] : R[1]; }
    if (v === 5) return K[0]; const g = 1.6 + t * 1.6 + (v === 0 ? 1.4 : v === 4 ? -1 : 0) + (temple && u < 22 ? 0.7 - u / 40 : 0) + (noise(i / 4, j / 3, 3) - 0.5) * 0.9, f = Math.floor(g); return K[Math.max(1, Math.min(4, f + (g - f > dith(i, j) ? 1 : 0)))];
  });
  for (const [is, i] of [[!l, a], [!r, a + S - 7]]) if (is) {
    q.rect(i, top - 6, 7, end - top + 6, K[0]).rect(i + 1, top - 5, 5, end - top + 4, K[3]).rect(i + 1, top - 5, 1, end - top + 4, K[4]).rect(i + 5, top - 5, 1, end - top + 4, K[1]);
    if (first) { block(q, i - 1, top - 15, 9, 12, K); q.rect(i + 1, top - 14, 5, 2, K[4]); } if (last) { block(q, i - 1, end - 15, 9, 15, K); q.rect(i, end - 14, 7, 3, K[4]); }
  }
}

const OLD = ["moss:0", "putty:2", "putty:4", "putty:6", "putty:8"], RED = ["wood:2", "clay:3", "clay:6", "clay:8", "clay:10"], LEAF = ["leaf:4", "leaf:6", "leaf:8", "turf:10"];
const tuft = (q, x, y, w, n) => { const G = LEAF.map(c); for (let i = 0; i < w; i += 1) { const h = 1 + Math.floor(hash(x + i, y, n) * 4); for (let j = 0; j < h; j += 1) q.set(x + i, y + j, G[Math.max(0, 3 - j - (hash(x + i, j, n) > 0.6 ? 1 : 0))]); } };
// A tile of an old wall: never the same height twice, green on top, and it tails off where it ends.
export function wall(q, a, b, p, x, y) {
  const on = (i, j) => ["K", "G"].includes(at(p, x + i, y + j)), [r, d, l] = [on(1, 0), on(0, 1), on(-1, 0)], T = OLD, back = on(0, -1) ? 0 : 7;
  const tall = (i) => Math.round((d ? 9 : 11) + hash(x * 3 + Math.floor(i / 8), y, 7) * 5 - Math.max(0, 5 - Math.min(l ? 99 : i, r ? 99 : 23 - i)));
  const h0 = tall(12); bricks(q, a, b + back - 16, S, S + 16 - back, T, { base: b + S, seed: 11, from: -x * S + a, tall: 8, lit: (i, j) => (b + S - j) / 40 - 1.1 });
  for (let i = 0; i < S; i += 1) { const h = tall(i), y0 = b + back - h; q.rect(a + i, b + back - 16, 1, Math.max(0, 16 - h), 0); q.set(a + i, y0, c(T[0])); const e = d ? S : S - h; for (let j = y0 + 1; j < b + e; j += 1) q.set(a + i, j, c(j === y0 + 1 || i === 0 && !l ? "putty:12" : (j - y0) % 9 === 8 || (i + Math.floor((j - y0) / 9) * 7) % 14 === 0 ? "putty:7" : ["putty:9", "putty:10", "putty:9"][Math.floor(hash((a + i) >> 3, j >> 2, 5) * 3)])); if (!d) q.set(a + i, b + e, c(T[0])); if ((!l && i === 0) || (!r && i === S - 1)) for (let j = y0; j < b + S; j += 1) q.set(a + i, j, c(T[0])); }
  for (let i = 0; i < S; i += 6) if (hash(x * 4 + i, y, 12) > 0.35) tuft(q, a + i, b + back - tall(i + 2), 6, 13); if (!d && hash(x, y, 14) > 0.5) tuft(q, a + 4, b + S - h0 + 1, 9, 15);
  // What's left of an arch, reaching for the other side.
  for (const s of [1, -1]) {
    let gap = 1; while (gap < 5 && [";", ":"].includes(at(p, x + s * gap, y))) gap += 1;
    if (gap < 2 || gap > 4 || at(p, x + s * gap, y) !== "K" || (on(0, 1) === on(0, 9) && d)) continue;
    // Two rows of stones thick, each row with its own joints, a dark underside, and legs of three big blocks.
    const half = (gap - 1) * 12, mid = s > 0 ? a + S + half : a - half, spring = b - 27, C = T.map(c), side = s > 0 ? a + 10 : a, rx = half, ry = Math.min(20, half * 0.8), D = 15;
    for (let n = 0; n < 3; n += 1) block(q, side + (n === 1 ? 1 : 0), spring - 2 + n * 9, n === 1 ? 13 : 14, 10, C);
    for (let i = 0; i <= half + D; i += 1) for (let j = -(Math.ceil(ry) + D); j <= 1; j += 1) {
      const px = mid - s * i - (s > 0 ? 1 : 0), py = spring + j, r0 = Math.hypot(i / rx, j / ry), r1 = Math.hypot(i / (rx + D), j / (ry + D)); if (r1 > 1) continue;
      if (r0 < 1) { const d = 1 - r0; if (d < 0.2 && j < -4) q.set(px, py, d < 0.035 ? C[0] : d < 0.12 || dith(px, py) > 0.5 ? c("moss:0") : C[1]); continue; } // the underside, in its own shade
      const v = (r0 - 1) / Math.max(0.001, (r0 - 1) + (1 - r1) * 1.0), ang = Math.atan2(-j / (ry + 7), i / (rx + 7)) * (half + 8), out = v > 0.5, w = out ? 11 : 9, k = ang + (out ? 5 : 0) + (s > 0 ? 0 : 3), n = Math.floor(k / w), e = k - n * w;
      if (r1 > 0.968 || r0 < 1.03 || e < 1 || Math.abs(v - 0.5) < 0.05) { q.set(px, py, r1 > 0.968 || r0 < 1.03 ? C[0] : C[1]); continue; }
      const t = (out ? 3.3 : 2.5) + (r1 > 0.9 ? 0.9 : 0) - (s < 0 ? 0.7 : 0) * (i / half) + (hash(n, out ? 1 : 2, x) - 0.5) * 1.2 + (hash(px, py, 5) > 0.93 ? -1 : 0), f = Math.floor(t); q.set(px, py, C[Math.max(1, Math.min(4, f + (t - f > dith(px, py) ? 1 : 0)))]);
    }
    for (let i = 0; i < half + 8; i += 5) if (hash(i, x, 2) > 0.5) { const px = mid - s * i, py = spring - Math.round(Math.sqrt(Math.max(0, 1 - (i / (rx + D)) ** 2)) * (ry + D)); tuft(q, px - 2, py, 6, i + x); }
  }
}
// Wide steps, cut into whatever they're in: a pale tread, a dark riser, and a cheek of rock each side with its own shade on them.
export function steps(q, a, b, p, x, y, rock) {
  if (rock === "pink") { cut(q, a, b, p, x, y); return; }
  const T = (rock === "pink" ? ["wood:2", "clay:5", "clay:7", "clay:9", "clay:11"] : OLD).map(c), [l, r] = [at(p, x - 1, y) !== "I", at(p, x + 1, y) !== "I"], behind = at(p, x, y + 1) === "A", [top, end] = rock === "pink" ? [at(p, x, y - 1) === "I" ? 0 : -6, at(p, x, y + 1) === "I" ? S : S + 2] : behind ? [-3, 9] : [-UP + 6, S], H = rock === "pink" ? 12 : 8, D = rock === "pink" ? 7 : 5;
  q.each(a, b + top, S, end - top, (i, j) => {
    const u = i - a, v = (j - b + 96) % H, n = Math.floor((j - b + 96) / H) + y * 24 / H, g = hash((i + n * 7) >> 3, n, 4), into = (l && u < 9 ? (9 - u) / 5 : 0) + (v > D ? 0.3 : 0);
    if (v === H - 1) return T[0];
    let t; if (v < D) t = 3.6 + (v === 0 ? 1 : 0) - v * 0.12 + (g > 0.8 ? -0.8 : g < 0.12 ? 0.5 : 0) - into; else t = 1.5 + (g - 0.5) * 0.8 - (v - D) * 0.15 - into * 0.4;
    const f = Math.floor(t); return T[Math.max(1, Math.min(4, f + (t - f > dith(i, j) ? 1 : 0)))];
  });
  for (const [is, i] of [[l, a - 1], [r, a + S - 5]]) if (is) { q.rect(i, b + top - 3, 6, end - top + 3, T[0]).rect(i + 1, b + top - 2, 4, end - top + 1, T[2]).rect(i + 1, b + top - 2, 1, end - top + 1, T[4]).rect(i + 2, b + top - 2, 2, end - top + 1, T[3]); for (let j = b + top + 7 + (x % 3) * 2; j < b + end - 3; j += 13) q.rect(i + 1, j, 4, 1, T[0]).rect(i + 1, j + 1, 4, 1, T[4]); }
}
// Steps cut into a face of rock, seen from the front: each one further back and a bit narrower, a lit tread over a shaded riser, the cut's left side in the dark and its right side in the light.
function cut(q, a, b, p, x, y) {
  const on = (i, j) => at(p, i, j) === "I", T = run("wood:1 clay:2 clay:4 sand:5 sand:8 sand:10 sand:11"), H = 8; let l = 0, r = 0, u = 0, d = 0; while (on(x - l - 1, y)) l += 1; while (on(x + r + 1, y)) r += 1; while (on(x, y - u - 1)) u += 1; while (on(x, y + d + 1)) d += 1;
  const left = a - l * S, wide = (l + r + 1) * S, top = b - u * S - 3, foot = b + (d + 1) * S + 1, n = Math.ceil((foot - top) / H);
  q.each(a, u ? b : top, S, (d ? S : S + 1) + (u ? 0 : 3), (i, j) => {
    const k = Math.floor((foot - 1 - j) / H), v = H - 1 - ((foot - 1 - j) % H), inset = 1 + Math.round(k * 7 / Math.max(3, n - 1)), e = i - left, f = left + wide - 1 - i;
    if (k >= n) return 0; if (e < inset || f < inset) { const s = e < inset; return Math.min(e, f) < inset - 4 ? 0 : (s ? e : f) === inset - 1 ? T[0] : s ? T[1] : T[4]; }
    if (v === H - 1) return T[0]; const g = hash((i + k * 7) >> 3, k, 4), near = e < inset + 7 ? (inset + 7 - e) / 6 : 0; const t = v < 5 ? 4.9 + (v === 0 ? 1.1 : -v * 0.16) + (g > 0.84 ? -0.8 : 0) - near - k * 0.06 : 2.4 + (g - 0.5) * 0.7 - near * 0.5, w = Math.floor(t); return T[Math.max(1, Math.min(6, w + (t - w > dith(i, j) ? 1 : 0)))];
  });
}
// The top of an old wall you can walk along: worn slabs, a kerb each side with green on it, and its front where it ends.
export function walk(q, a, b, p, x, y) {
  const on = (i, j) => at(p, x + i, y + j) === "A", [u, r, d, l] = [on(0, -1), on(1, 0), on(0, 1), on(-1, 0)], y0 = b - UP, foot = at(p, x, y + 1) === "I", head = at(p, x, y - 1) === "I", T = OLD.map(c);
  slabs(q, a, y0, S, S, { a: ["putty:5", "putty:6", "putty:7", "putty:8"], b: ["putty:6", "putty:7", "putty:8", "putty:9"], joint: "putty:3" }, { seed: 31 });
  if (!d && !foot) { bricks(q, a, y0 + S, S, UP, OLD, { base: b + S, seed: 6, tall: 6, long: 12, from: -x * S + a, lit: (i, j) => (b + S - j) / 30 - 0.7 }); q.rect(a, y0 + S - 2, S, 2, T[4]).rect(a, y0 + S, S, 1, T[0]).rect(a, b + S - 1, S, 1, T[0]); }
  const kerb = (i, j, w, n) => { const h = 5 + Math.floor(hash(x * 2 + n, y * 2, 23) * 5); if (hash(x + n, y, 24) < 0.14) return; block(q, a + i, y0 + j - h, w, h + 7, T); q.rect(a + i + 1, y0 + j - h + 1, w - 2, 3, T[4]); if (hash(x, y + n, 25) > 0.4) tuft(q, a + i, y0 + j - h, w, n); };
  if (!u && !head) { kerb(0, 3, 12, 1); kerb(12, 3, 12, 2); } if (!l) { kerb(0, 9, 6, 3); kerb(0, 20, 6, 4); } if (!r) { kerb(18, 9, 6, 5); kerb(18, 20, 6, 6); }
  if (!l && !d) q.rect(a, y0 + S, 1, UP, T[0]); if (!r && !d) q.rect(a + S - 1, y0 + S, 1, UP, T[0]);
}
const WOOD = run("wood:0 wood:3 wood:5 wood:7 wood:8"), ROPE = run("wood:1 sand:4 sand:7");
// A bridge up in the trees, with legs wherever there's nothing in front of it, and a rope along each side.
export function deck(q, a, b, p, x, y) {
  const on = (i, j) => at(p, x + i, y + j) === "A", [u, r, d, l] = [on(0, -1), on(1, 0), on(0, 1), on(-1, 0)], across = (on(1, 0) && on(2, 0)) || (on(-1, 0) && on(-2, 0)), y0 = b - UP, foot = at(p, x, y + 1) === "I";
  q.each(a, y0, S, S, (i, j) => { const [m, n] = across ? [i - a, j - y0 + y * S] : [j - y0, i - a + x * S], k = Math.floor(m / 6), v = m % 6, g = hash(k + (across ? x : y) * 4, across ? y : x, 3); if (v === 5) return WOOD[0]; const t = 1.7 + g * 1.5 + (v === 0 ? 0.9 : v === 4 ? -0.7 : 0) + (noise(n / 8, k * 3 + v, 5) - 0.5), f = Math.floor(t); return WOOD[Math.max(1, Math.min(4, f + (t - f > 0.5 ? 1 : 0)))]; });
  if (!d) { q.rect(a, y0 + S, S, 5, WOOD[1]).rect(a, y0 + S, S, 1, WOOD[3]).rect(a, y0 + S + 4, S, 1, WOOD[0]); if (!foot) for (const i of l && r ? [9] : [3, 16]) q.rect(a + i, y0 + S + 5, 5, UP - 6, WOOD[0]).rect(a + i + 1, y0 + S + 5, 3, UP - 7, WOOD[2]).rect(a + i + 1, y0 + S + 5, 1, UP - 7, WOOD[3]); }
  const post = (i, j) => { q.rect(a + i - 1, y0 + j - 11, 5, 14, WOOD[0]).rect(a + i, y0 + j - 10, 3, 12, WOOD[2]).rect(a + i, y0 + j - 10, 1, 12, WOOD[3]).rect(a + i, y0 + j - 10, 3, 2, WOOD[4]); }, cord = (i, j, w, h) => q.rect(a + i, y0 + j, w, h + (h === 1 ? 1 : 0), ROPE[0]).rect(a + i, y0 + j, w, h, ROPE[2]);
  if (!u && at(p, x, y - 1) !== "I") { for (let i = 0; i < S; i += 1) cord(i, -8 + Math.round(Math.sin((i / S) * Math.PI) * 2), 1, 1); post(l ? 11 : 0, 2); if (!r) post(20, 2); }
  if (!l) { cord(0, -8, 1, S); q.rect(a + 1, y0 - 8, 1, S, ROPE[0]); post(0, 3); post(0, 19); } if (!r) { cord(S - 1, -8, 1, S); q.rect(a + S - 2, y0 - 8, 1, S, ROPE[0]); post(20, 3); post(20, 19); }
}
// The ladder at the end of one. Two squares share a wide one.
export function climb(q, a, b, p, x, y) {
  const l = at(p, x - 1, y) !== "I", r = at(p, x + 1, y) !== "I", behind = at(p, x, y + 1) === "A", [top, end] = behind ? [-6, 12] : [-UP + 3, 23];
  for (let j = top + 3; j < end - 1; j += 6) q.rect(a + (l ? 4 : 0), b + j, S - (l ? 4 : 0) - (r ? 4 : 0), 4, WOOD[0]).rect(a + (l ? 4 : 0), b + j, S - (l ? 4 : 0) - (r ? 4 : 0), 2, WOOD[4]).rect(a + (l ? 4 : 0), b + j + 2, S - (l ? 4 : 0) - (r ? 4 : 0), 1, WOOD[2]);
  for (const [is, i] of [[l, 2], [r, S - 7]]) if (is) q.rect(a + i, b + top, 5, end - top, WOOD[0]).rect(a + i + 1, b + top + 1, 3, end - top - 2, WOOD[2]).rect(a + i + 1, b + top + 1, 1, end - top - 2, WOOD[3]);
}
// What somebody huge is set in: a ring of stones in the floor, w by h dots, with water in it, or the sea, or turned earth with roots, or a round footing.
export function basin(w, h, _up, what) {
  const q = new Plate(w, h + 8), cx = (w - 1) / 2, cy = h / 2, rx = w / 2 - 1, ry = h / 2 - 1, W = { pond: "sea:1 sea:2 sea:3 sea:5", sea: "sea:1 sea:3 sea:5 sea:8", earth: "wood:0 wood:2 wood:4 clay:5", stone: "wood:2 sand:1 sand:3 sand:5" }[what].split(" ").map(c), T = (what === "sea" ? "tile:3 tile:6 tile:8 tile:10 tile:12" : what === "stone" ? "wood:3 sand:2 sand:4 sand:6 sand:8" : "moss:0 putty:3 putty:5 putty:7 putty:9").split(" ").map(c), lip = what === "earth" ? 0.86 : 0.8;
  q.each(0, 0, w, h + 8, (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, d = Math.hypot(u, v), a = Math.atan2(v, u), o = (a / 6.2832 + 1) * 22, n = Math.floor(o), e = o - n;
    if (d > 1) { const v2 = (y - 5 - cy) / ry; if (v > 0 && Math.hypot(u, v2) <= 1) return y - 5 - cy > 0 && Math.hypot(u, (y - 4.2 - cy) / ry) > 1 ? T[0] : e < 0.09 ? T[0] : T[1]; const v3 = (y - 9 - cy) / ry; return v > 0 && Math.hypot(u * 0.98, v3) <= 1 && dith(x, y) > 0.55 ? c("ink:0") : 0; }
    if (d > lip) { if (what === "earth" && hash(n, 3, 5) < 0.3) return W[1]; if (e < 0.09 || d > 0.975) return T[0]; const t = 3 - (u + v) * 0.9 + (hash(n, 2, 6) - 0.5) * 1.4 + (d > 0.94 && u + v < 0 ? 0.6 : 0) - (d < lip + 0.03 && u + v < 0 ? 1.4 : 0), f = Math.floor(t); return T[Math.max(1, Math.min(4, f + (t - f > dith(x, y) ? 1 : 0)))]; }
    const in_ = Math.hypot(u, (y - 5 - cy) / ry) > lip && v < 0; if (in_) return Math.hypot(u, (y - 3 - cy) / ry) > lip ? T[0] : W[0]; // the near side of the far edge, in shade
    if (what === "stone") { const s = Math.abs(d * 5 - Math.floor(d * 5)); return s < 0.12 ? W[0] : W[2 - (u + v > 0.4 ? 1 : 0) + (s < 0.3 ? 1 : 0)]; }
    if (what === "earth") return hash(x >> 1, y >> 1, 9) > 0.86 ? W[3] : noise(x / 7, y / 5, 9) > 0.5 ? W[2] : W[1];
    const g = hash(x >> 2, y, 9); return g > 0.92 ? W[3] : noise(x / 13, y / 6, 9) > 0.55 ? W[2] : W[1];
  });
  if (what === "earth") for (let n = 0; n < 9; n += 1) { let x = cx + Math.cos(n * 0.7) * rx * 0.5, y = cy + Math.sin(n * 0.7) * ry * 0.5; for (let i = 0; i < 26; i += 1) { x += Math.cos(n * 0.7) * 1.1 + Math.sin(i / 4 + n) * 0.5; y += Math.sin(n * 0.7) * 0.6; const t = i > 18 ? 1 : 2; q.rect(Math.round(x), Math.round(y), 2, t + 1, c("moss:0")).rect(Math.round(x), Math.round(y), 2, t, c(i % 7 ? "mead:2" : "mead:4")); } }
  return q.canvas();
}
// Snow lying along the top of whatever's been painted.
export function snowed(q) {
  const K = run("blue:7 slate:10 slate:12 stone:12"), was = q.k.slice(), at = (i, j) => (j < 0 ? 0 : was[j * q.w + i]);
  for (let i = 0; i < q.w; i += 1) for (let j = 0; j < q.h; j += 1) { if (!at(i, j) || at(i, j - 1)) continue; const deep = 4 + Math.round(Math.sin(i * 0.7) + noise(i / 6, 3, 5) * 3); for (let n = 0; n < deep && at(i, j + n); n += 1) q.set(i, j + n, K[n === deep - 1 ? 0 : n > deep / 2 ? 1 + (dith(i, j + n) > 0.5 ? 1 : 0) : 3]); }
}
// A run of clipped hedge, w by h squares: a flat pale top, and its front.
export function hedge(w, h, n) {
  const W = w * S, F = 17, H = h * S + F - 4, q = new Plate(W + 2, H + 2), K = run("moss:0 mead:1 mead:2 mead:4 mead:6 turf:8 turf:10"), deep = H - F, R = 9;
  const flat = (i, j) => { const u = Math.max(R - i, i - (W - 1 - R), 0), v = Math.max(R - j, j - (deep - 1 - R), 0); return i >= 0 && j >= 0 && i < W && j < deep && u * u + v * v <= R * R; }, on = (i, j) => { for (let k = 0; k <= F; k += 1) if (flat(i, j - k)) return k + 1; return 0; };
  for (let j = 0; j < H; j += 1) for (let i = 0; i < W; i += 1) {
    const k = on(i, j); if (!k) continue; const edge = !on(i - 1, j) || !on(i + 1, j) || !on(i, j - 1) || !on(i, j + 1); if (edge) { q.set(i + 1, j + 1, K[0]); continue; }
    const row = Math.floor(j / 5), o = i + (row % 2) * 4, m = Math.floor(o / 8), u = (o % 8) - 3.5, v = (j % 5) - 2, s = 1 - (u * u) / 16 - (v * v) / 7; let t = (k === 1 ? 4.5 : 3 - k / 9) + (hash(m, row, n) - 0.5) + (s > 0.45 ? 0.6 : s < -0.1 ? -1.1 : 0); if (k === 1 && (!flat(i, j - 3) || !flat(i - 3, j))) t += 0.8; if (k === 1 && !flat(i, j + 2)) t += 0.6; if (k === 2 || k === 3) t -= 0.9; if (i > W - 8) t -= 0.7;
    const f = Math.floor(t); q.set(i + 1, j + 1, K[Math.max(1, Math.min(6, f + (t - f > dith(i, j) ? 1 : 0)))]);
  }
  for (let i = 0; i < w * h; i += 1) if (hash(i, n, 8) > 0.55) { const x = 5 + Math.floor(hash(i, n, 9) * (W - 10)), y = 4 + Math.floor(hash(n, i, 9) * (H - 9)), k = c(hash(i, n, 7) > 0.5 ? "stone:12" : "rose:7"); q.set(x, y, k); q.set(x + 1, y, k); q.set(x, y + 1, step(k, -2)); }
  return q.canvas();
}
// A bed of tulips in a low clipped edge.
const TULIP = { "bed-red": [["red:3", "red:5", "red:7"], ["rose:4", "rose:6", "rose:8"]], "bed-gold": [["gold:4", "gold:7", "gold:9"], ["stone:8", "stone:11", "stone:12"]], "bed-blue": [["blue:3", "blue:5", "blue:7"], ["stone:8", "stone:11", "stone:12"]] };
export function bed(name, w, h, lean) {
  const W = w * S, H = h * S + 6, q = new Plate(W, H), K = run("moss:0 mead:1 mead:3 mead:5 turf:8 turf:10"), D = run("wood:1 wood:2 wood:4");
  q.each(1, 5, W - 2, H - 5, (i, j) => { const e = Math.min(i - 1, W - 2 - i, j - 5, H - 1 - j); if (e === 0) return K[0]; if (e > 5 && j < H - 9) return D[e < 7 || j < 13 ? 0 : hash(i >> 1, j >> 1, 5) > 0.7 ? 2 : 1]; const o = i + (Math.floor(j / 4) % 2) * 3, u = (o % 6) - 2.5, t = (j > H - 7 ? 2.2 - (j - H + 7) * 0.2 : 3.7) - Math.abs(u) * 0.35 + (hash(Math.floor(o / 6), j >> 2, 3) - 0.5); return K[Math.max(1, Math.min(5, Math.round(t)))]; });
  const rows = Math.max(1, Math.floor((h * S - 8) / 12)), G = run("mead:2 mead:4 turf:9");
  for (let r = 0; r < rows; r += 1) { const y = 20 + r * 12, C = TULIP[name][r % 2].map(c); for (let a = 13 + (r % 2) * 6; a < W - 10; a += 12) {
    const n = lean ? 1 : 0, up = hash(a, r, 3) > 0.5 ? 1 : 0; q.rect(a, y - 5, 2, 7, G[1]).rect(a - 3, y - 2, 2, 3, G[0]).rect(a + 3, y - 3, 2, 4, G[2]).rect(a - 2, y, 6, 2, G[0]); const x = a - 3 + n, t = y - 12 - up; q.rect(x, t + 1, 7, 6, C[1]).rect(x, t + 1, 2, 5, C[2]).rect(x + 5, t + 2, 2, 5, C[0]).rect(x, t, 1, 2, C[2]).rect(x + 3, t, 1, 2, C[2]).rect(x + 6, t, 1, 2, C[1]).rect(x + 2, t + 1, 1, 1, C[0]).rect(x + 4, t + 1, 1, 1, C[0]).rect(x + 1, t + 7, 5, 1, C[0]);
  } }
  return q.canvas();
}
// Old flagstones out of doors, with the grass coming up through most of them.
export function paving(p) {
  const q = new Plate(p.w * S, p.h * S), T = run("putty:4 putty:5 putty:6 putty:6 putty:7 putty:8"), on = (x, y) => [";", "K", "G"].includes(at(p, x, y));
  for (let y = 0; y < p.h * 2; y += 1) for (let x = -1; x < p.w * 2; x += 1) {
    const w = 16 + Math.floor(hash(x, y, 1) * 5), h = 11, a = x * 18 + (y % 2) * 9, b = y * 12, n = hash(x, y, 2); if (!on(Math.floor((a + w / 2) / S), Math.floor((b + 6) / S)) || n < 0.14) continue;
    q.each(a + 1, b + 1, w - 2, h - 1, (i, j) => { const e = Math.min(i - a - 1, a + w - 2 - i, j - b - 1, b + h - 1 - j); if (noise(i / 4, j / 4, 6) * 5 > e + 2.2 || (e === 0 && Math.min(i - a - 1, a + w - 2 - i) === 0 && Math.min(j - b - 1, b + h - 1 - j) === 0)) return 0; const t = 1.7 + n * 1.2 + (j === b + 1 ? 1 : j === b + h - 1 ? -1 : 0) + (noise(i / 5, j / 3, 4) - 0.5) * 1.3, f = Math.floor(t); return T[Math.max(1, Math.min(5, f + (t - f > dith(i, j) ? 1 : 0)))]; });
    if (hash(x, y, 4) > 0.45) tuft(q, a + Math.floor(hash(x, y, 5) * 10), b + (n > 0.6 ? 0 : 7), 6, 9);
  }
  return q.canvas();
}
export { css, capstones };
