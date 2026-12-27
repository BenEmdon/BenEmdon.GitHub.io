/*
  The Long Road to Dawnspire: painting with the palette.

  The map's places are made of numbered colours and not of light and dark
  mixed any old way. Every number belongs to a row that runs from dark to
  light, so shade is a step down the row and lamplight a step towards
  warmth, and where two steps meet they do it through the check. A Plate is
  a sheet of those numbers, twenty-four dots to a square of the map.

  The colours and the small drawings (land-art.js) are written by
  tools/dawnspire-art/lift/land.py off the owner's pictures.
*/

import { ROWS, BRIGHT, ART } from "./land-art.js?v=k3";

export const S = 24; // dots to a square
const hex = (s) => [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
export const RGB = [[0, 0, 0]], AT = {}; // colour 0 is nothing
const down = [0], up = [0], rowOf = [""], posOf = [0];
for (const [name, list] of [...Object.entries(ROWS), ...Object.entries(BRIGHT)]) {
  const all = list.split(" "); AT[name] = RGB.length;
  all.forEach((c, i) => { const n = RGB.length; RGB.push(hex(c)); rowOf.push(name); posOf.push(i); down.push(i ? n - 1 : name === "ink" ? n : 1); up.push(i < all.length - 1 ? n + 1 : n); });
}
export const N = RGB.length;
// ink("stone", 4): the fifth colour of that row, dark to light. ink("stone:4") is the same.
const inks = new Map();
export function ink(name, i) { if (typeof name === "number") return name; const key = i === undefined ? name : `${name}:${i}`; if (!inks.has(key)) { const [r, q] = key.split(":"); inks.set(key, AT[r] + Number(q || 0)); } return inks.get(key); }
export const run = (list) => list.split(" ").flatMap((s) => { const [r, q] = s.split(":"), [a, b] = q.split("-").map(Number); return b === undefined ? [AT[r] + a] : Array.from({ length: b - a + 1 }, (_, i) => AT[r] + a + i); });
const gap = (a, b) => { const r = (a[0] + b[0]) / 2, x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2]; return (2 + r / 256) * x * x + 4 * y * y + (2 + (255 - r) / 256) * z * z; };
export const nearest = (c, from = 1, to = N) => { let best = from, d = 1e9; for (let i = from; i < to; i += 1) { const q = gap(c, RGB[i]); if (q < d) { d = q; best = i; } } return best; };
// What each colour turns into under a lamp, by moonlight, and under snow.
const table = (f) => { const t = new Uint8Array(N); for (let i = 1; i < N; i += 1) t[i] = nearest(f(RGB[i]), 1, AT.lantern); return t; };
export const WARM = table(([r, g, b]) => [Math.min(255, r * 0.98 + 34), g * 0.97 + 14, b * 0.8]);
export const COOL = table(([r, g, b]) => [r * 0.8, g * 0.92 + 4, Math.min(255, b * 0.98 + 26)]);
const STEPS = 6, shades = new Uint8Array(N * (STEPS * 2 + 1));
for (let i = 1; i < N; i += 1) { let a = i, b = i; shades[i * 13 + 6] = i; for (let n = 1; n <= 6; n += 1) { a = down[a]; b = up[b]; shades[i * 13 + 6 - n] = a; shades[i * 13 + 6 + n] = b; } }
export const step = (c, n) => shades[c * 13 + 6 + (n < -6 ? -6 : n > 6 ? 6 : n)];
export const kin = (c) => [rowOf[c], posOf[c]];

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
export const dith = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; // 0 to 1
export const hash = (x, y, s = 1) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// Looked up in a table, since every dot of a room asks a few times.
const MIX = new Uint16Array(2048), HOW = new Float32Array(2048);
{ const P = Array.from({ length: 1024 }, (_, i) => [hash(i, 5, 77), i]).sort((a, b) => a[0] - b[0]); for (let i = 0; i < 2048; i += 1) { MIX[i] = P[i & 1023][1]; HOW[i] = hash(i & 1023, 9, 78); } }
export function noise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), q = MIX[s & 1023], l = MIX[(xi & 1023) + q] + (yi & 1023), r = MIX[((xi + 1) & 1023) + q] + (yi & 1023);
  const c = HOW[l & 1023], d = HOW[(l + 1) & 1023]; return c + (HOW[r & 1023] - c) * a + (d + (HOW[(r + 1) & 1023] - d) * a - c - (HOW[r & 1023] - c) * a) * b;
}

// The small drawings, unpacked the first time they're wanted: { w, h, ax, ay, k }.
const open = new Map();
const CH = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+/*-_=";
export function art(name) {
  if (!open.has(name)) {
    const a = ART[name]; if (!a) return null;
    const [w, h, ax, ay, colours, dots] = a, map = colours.split(" ").map((c) => ink(c)), k = new Uint8Array(w * h); let n = 0;
    for (let i = 0; i < dots.length; i += 1) { const c = dots[i]; if (c === ".") { let m = ""; while (dots[i + 1] >= "0" && dots[i + 1] <= "9") { i += 1; m += dots[i]; } n += m ? Number(m) : 1; if (dots[i + 1] === ";") i += 1; } else { k[n] = map[CH.indexOf(c)]; n += 1; } }
    open.set(name, { w, h, ax, ay, k });
  }
  return open.get(name);
}
export const arts = (start) => Object.keys(ART).filter((n) => n.startsWith(start));

export class Plate {
  constructor(w, h) { this.w = w; this.h = h; this.k = new Uint8Array(w * h); }
  set(x, y, c) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.k[y * this.w + x] = c; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.k[y * this.w + x] : 0; }
  rect(x, y, w, h, c) { const [a, b, m, n] = [Math.max(0, x), Math.max(0, y), Math.min(this.w, x + w), Math.min(this.h, y + h)]; for (let j = b; j < n; j += 1) if (m > a) this.k.fill(c, j * this.w + a, j * this.w + m); return this; }
  // f(x, y, what's there) says what goes there; 0 or nothing leaves it.
  each(x, y, w, h, f) { const [a, b, m, n] = [Math.max(0, x), Math.max(0, y), Math.min(this.w, x + w), Math.min(this.h, y + h)]; for (let j = b; j < n; j += 1) for (let i = a; i < m; i += 1) { const q = j * this.w + i, c = f(i, j, this.k[q]); if (c) this.k[q] = c; } return this; }
  // A drawing with its foot at x, y. map: a table to put its colours through.
  put(a, x, y, { flip = false, map = null, up: n = 0 } = {}) {
    if (typeof a === "string") a = art(a); if (!a) return this;
    const x0 = Math.round(x) - (flip ? a.w - 1 - a.ax : a.ax), y0 = Math.round(y) - a.ay;
    for (let j = 0; j < a.h; j += 1) { const q = y0 + j; if (q < 0 || q >= this.h) continue; for (let i = 0; i < a.w; i += 1) { let c = a.k[j * a.w + (flip ? a.w - 1 - i : i)]; if (!c) continue; const p = x0 + i; if (p < 0 || p >= this.w) continue; if (map) c = map[c]; if (n) c = step(c, n); this.k[q * this.w + p] = c; } }
    return this;
  }
  shade(x, y, n) { const q = y * this.w + x; if (x >= 0 && y >= 0 && x < this.w && y < this.h && this.k[q]) this.k[q] = step(this.k[q], n); }
  // Darker or lighter by a wandering amount: whole steps, and the check in between. f says how many.
  light(f, x = 0, y = 0, w = this.w, h = this.h) { return this.each(x, y, w, h, (i, j, c) => { if (!c) return 0; const v = f(i, j); if (!v) return c; const a = Math.floor(v), n = a + (v - a > dith(i, j) ? 1 : 0); return n ? step(c, n) : c; }); }
  rgba(from = 0, to = this.h) { const d = new Uint8ClampedArray(this.w * (to - from) * 4), o = new Uint32Array(d.buffer); for (let i = from * this.w, n = 0; i < to * this.w; i += 1, n += 1) { const c = this.k[i]; if (c) o[n] = INT[c]; } return d; }
  // As something that goes down dot for dot (dense.js).
  canvas() { const c = document.createElement("canvas"); c.width = this.w; c.height = this.h; c.dots = true; c.getContext("2d").putImageData(new ImageData(this.rgba(), this.w, this.h), 0, 0); return c; }
}
export const INT = new Uint32Array(N); RGB.forEach(([r, g, b], i) => { INT[i] = i ? ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0 : 0; });
export const css = (c) => { const q = RGB[ink(c)]; return `rgb(${q[0]},${q[1]},${q[2]})`; };

/* ---------- stone ---------- */

// Courses of brick, his way: long blocks, a pale top edge, a dark joint, no two quite the same tone.
// tones: joint, dark, main, light, pale. h: how tall a course is. The courses are counted from `base`, where the wall stands.
export function bricks(p, x, y, w, h, tones, { tall = 8, long = 17, base = y + h, seed = 1, lit = () => 0, from = 0 } = {}) {
  const T = tones.map((c) => ink(c));
  p.each(x, y, w, h, (i, j) => {
    const up2 = base - 1 - j, row = Math.floor(up2 / tall), q = tall - 1 - (up2 % tall); // 0 at the top of a course
    const off = (row % 2) * (long >> 1) + Math.floor(hash(row, 3, seed) * 5), a = i - from + off + 400 * long, n = Math.floor(a / long), wob = Math.floor(hash(n, row, seed + 7) * 4), u = a - n * long, joint = wob;
    if (q === tall - 1 || u === joint) return T[0];
    const m = u < joint ? n - 1 : n, g = hash(m, row, seed + 3);
    let v = 2 + (g > 0.76 ? 1 : g < 0.24 ? -1 : 0) * 0.8 + lit(i, j);
    if (q === 0) v += 1.1; else if (q === tall - 2) v -= 0.7;
    if (u === joint + 1) v += 0.4;
    v += (noise(i / 5, j / 3, seed + 11) - 0.5) * 1.1;
    const f = Math.floor(v), c = T[Math.max(1, Math.min(4, f + (v - f > 0.35 + dith(i, j) * 0.3 ? 1 : 0)))];
    return c;
  });
}
// A floor of big square slabs. tones: joint, then three or more from dark to light; warm: some of them another stone.
export function slabs(p, x, y, w, h, T, { seed = 1, odd = 0.45, ok = null, worn = 0.5 } = {}) {
  const A = T.a.map((c) => ink(c)), B = (T.b || T.a).map((c) => ink(c)), J = ink(T.joint), Jl = ink(T.edge || T.joint);
  p.each(x, y, w, h, (i, j) => {
    if (ok && !ok(i, j)) return 0;
    const m = Math.floor(i / S), n = Math.floor(j / S), u = i - m * S, v = j - n * S, g = hash(m, n, seed), P = noise(m / 2.6 + 9, n / 2.2 + 4, seed + 1) * 0.72 + hash(m, n, seed + 1) * 0.34 < odd ? B : A;
    if (u === 0 || v === 0) return hash(i >> 1, j >> 1, seed + 5) > 0.9 ? Jl : J;
    let t = 1 + (g - 0.5) * 1.5 + (noise(i / 7, j / 5, seed + 2) - 0.5) * worn * 2.6;
    if (u === 1 || v === 1) t += 0.7; else if (u === S - 1 || v === S - 1) t -= 0.5;
    const f = Math.floor(t); return P[Math.max(0, Math.min(P.length - 1, f + (t - f > 0.34 + dith(i, j) * 0.32 ? 1 : 0)))];
  });
  // Cracks and chips, one slab in nine or so, following the stone.
  for (let n = Math.floor(y / S); n * S < y + h; n += 1) for (let m = Math.floor(x / S); m * S < x + w; m += 1) {
    const g = hash(m, n, seed + 21); if (g > 0.17) continue;
    let [a, b] = [m * S + 3 + Math.floor(hash(m, n, seed + 22) * 18), n * S + 1]; const lean = hash(m, n, seed + 23) > 0.5 ? 1 : -1, long = 6 + Math.floor(hash(m, n, seed + 24) * 12);
    for (let q = 0; q < long; q += 1) { if ((ok && !ok(a, b)) || a < x || a >= x + w || b >= y + h) break; p.set(a, b, J); if (p.get(a + 1, b) !== J) p.shade(a + 1, b, 1); if (hash(a, b, seed) > 0.42) a += lean; b += hash(b, a, seed) > 0.25 ? 1 : 0; }
  }
}
