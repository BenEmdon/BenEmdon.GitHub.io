/*
  The Long Road to Dawnspire: places, in clean dithered dots.

  The house style, from the first build's front page: a few flat tones to
  a surface, and where two meet, an ordered checker between them. Bricks,
  leaves and flowers are small shapes that repeat. Lots of calm space.
  Every place is painted at the size of the window, one dot to a cell, so
  nothing's ever cropped, stretched or two sizes of dot at once.
*/

export const INK = {
  a: "#bcd26c", b: "#8fbc5e", c: "#5da24e", d: "#3e7f45", e: "#2b5c46", f: "#1e4534", // greens, light to deep
  j: "#c79a5b", i: "#9a6d3f", g: "#6e4a2c", h: "#4c331e", // wood
  k: "#f2cf6b", l: "#fdfdff", m: "#f2ead8", n: "#e3cf98", o: "#cdb27a", p: "#a98b58", // accents, the road
  q: "#2e62a7", r: "#5e8ec5", s: "#9dbfe1", t: "#dfeef6", $: "#bfd7ec", // sky and water
  u: "#d5d8d3", v: "#a9b2b4", w: "#78869a", x: "#4c5b77", // stone
  A: "#4a66d0", y: "#1f3fb5", z: "#15256e", B: "#0d1747", N: "#141a33", // cobalt, and the dark
  G: "#d9534a", H: "#8f2d3c", I: "#f0a3a3", J: "#e8893a", K: "#a84e22", // reds
  O: "#ff9e2c", P: "#ffd98a", Q: "#a8541c", E: "#fff6da", // light
};
const pack = (h) => { const n = parseInt(h.slice(1), 16); return ((255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
const COL = Object.fromEntries(Object.entries(INK).map(([k, v]) => [k, pack(v)]));
// More colours, by name, for a place that needs its own.
export const more = (o) => { for (const k in o) { INK[k] = o[k]; COL[k] = pack(o[k]); } };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
export const grain = (x, y, s = 1) => { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const half = (x, y) => (bayer(x, y) - 7.5) / 16; // -0.47 to 0.47

export class Sheet {
  constructor(w, h) { this.w = w; this.h = h; this.px = new Uint32Array(w * h); }
  set(x, y, c) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = c ? COL[c] : 0; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) this.set(x + i, y + j, c); }
  oval(cx, cy, rx, ry, c) { for (let y = Math.ceil(cy - ry); y <= cy + ry; y += 1) for (let x = Math.ceil(cx - rx); x <= cx + rx; x += 1) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) this.set(x, y, c); }
  rows(rows, x, y, map = {}) { rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== ".") this.set(x + i, y + j, map[c] || c); })); }
  // Tones from light to dark, picked by v (0 to 1) with the checker where they meet.
  tone(x, y, v, tones, soft = 1) { const n = tones.length; this.set(x, y, tones[Math.max(0, Math.min(n - 1, Math.floor(v * n + half(x, y) * soft + 0.0)))]); }
  canvas() { const c = document.createElement("canvas"); c.width = this.w; c.height = this.h; c.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(this.px.buffer), this.w, this.h), 0, 0); return c; }
}

/* ---------- the things places are made of ---------- */

export function sky(s, to, tones = "qrs", x0 = 0, x1 = s.w) { const n = tones.length; for (let y = 0; y < to; y += 1) for (let x = x0; x < x1; x += 1) { const v = (y / to) * n - 0.25 + half(x, y) * 0.95; s.set(x, y, tones[Math.max(0, Math.min(n - 1, Math.floor(v)))]); } }
export function cloud(s, x, y, k = 1) { s.oval(x, y, 11 * k, 2.4 * k, "t"); s.oval(x + 7 * k, y - 2 * k, 6 * k, 2 * k, "t"); s.oval(x - 4 * k, y - 1.6 * k, 4.4 * k, 1.8 * k, "t"); }
// One great heap of summer cloud: round puffs, white where the light lands, blue
// underneath, thinning into the sky along the bottom.
export function heapcloud(s, cx, base, w, tall, seed = 1) {
  const puffs = [];
  const add = (x, y, r) => puffs.push([x, y, r]);
  for (let i = 0; i < 74; i += 1) { // big ones low down, small ones round the top
    const u = grain(i, 1, seed) * 2 - 1;
    const crown = (0.62 + 0.38 * Math.cos(u * 4.4 + seed)) * (1 - Math.abs(u) ** 2.2);
    const up = crown * tall * Math.sqrt(grain(i, 2, seed));
    add(cx + u * w * 0.52, base - up, w * (0.045 + 0.05 * grain(i, 3, seed)) * (1.75 - (up / tall) * 0.95) * (1.1 - Math.abs(u) * 0.5));
  }
  puffs.sort((a, b) => a[1] - b[1]);
  // Which puff's in front, one puff at a time. Much quicker than asking every dot.
  const own = new Int16Array(s.w * s.h).fill(-1);
  puffs.forEach(([a, b, r], n) => { const q = r * 0.86; for (let y = Math.max(0, Math.ceil(b - q)); y <= Math.min(s.h - 1, base + 2, b + q); y += 1) { const half1 = r * Math.sqrt(Math.max(0, 1 - ((y - b) / q) ** 2)); for (let x = Math.max(0, Math.ceil(a - half1)); x <= Math.min(s.w - 1, a + half1); x += 1) own[y * s.w + x] = n; } });
  for (let y = 0; y < Math.min(s.h, base + 3); y += 1) for (let x = 0; x < s.w; x += 1) {
    const p = puffs[own[y * s.w + x]];
    if (!p) continue;
    const on = [(x - p[0]) / p[2], (y - p[1]) / (p[2] * 0.86)];
    const low = (y - (base - tall * 0.42)) / (tall * 0.42); // 0 half way down, 1 at the bottom
    if (low > 0.72 && bayer(x, y) / 16 < (low - 0.72) * 3.4) continue;
    const v = 0.27 + on[0] * 0.2 + on[1] * 0.36 + Math.max(0, low) * 0.34 + ((x - cx) / w) * 0.2;
    s.tone(x, y, Math.max(0, Math.min(0.99, v)), ["l", "l", "t", "$", "s"], 0.8);
  }
}
// A round hill, lit from the upper left.
export function hill(s, top, to, tones = "cde", steep = 18) { for (let x = 0; x < s.w; x += 1) { const y0 = Math.round(top(x)); const lean = (top(x + 3) - top(x - 3)) / 6; for (let y = y0; y < to; y += 1) { const d = y - y0; if (d < 1) s.set(x, y, tones[0]); else s.tone(x, y, Math.min(0.99, 0.3 + (d / steep) * 0.55 - lean * 0.5), tones, 1.1); } } }
export function stone(s, x0, y0, w, h, teeth = true, tones = "uvwx") {
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const row = Math.floor((y0 + y) / 5); const v = x / w + (bayer(x, y) - 8) / 40; s.set(x0 + x, y0 + y, (y0 + y) % 5 === 4 || (x0 + x + (row % 2) * 5) % 10 === 0 ? tones[3] : v < 0.3 ? tones[0] : v < 0.72 ? tones[1] : tones[2]); }
  if (teeth) for (let x = 0; x < w; x += 6) { const n = Math.min(4, w - x); s.rect(x0 + x, y0 - 4, n, 4, x / w < 0.6 ? tones[1] : tones[2]); s.rect(x0 + x, y0 - 4, n, 1, tones[0]); }
}
export function roof(s, x0, y0, w, h, tones = "Ayz") { for (let y = 0; y < h; y += 1) { const r = (w / 2) * (y / h); for (let x = -r; x <= r; x += 1) s.set(Math.round(x0 + w / 2 + x), y0 + y, y % 4 === 3 ? tones[2] : x < -r * 0.2 ? tones[0] : tones[1]); } }
export function slot(s, x, y, lit) { s.rect(x, y, 3, 6, lit ? "P" : "N"); }
export function hedge(s, y0, tall, skip = () => false) { for (let x = 0; x < s.w; x += 1) { const top = y0 - (Math.floor(x / 19) % 2 ? 3 : 0); for (let y = top; y < y0 + tall; y += 1) { if (skip(x, y)) continue; const leaf = grain(x >> 1, y >> 1, 81); s.set(x, y, y === top ? "f" : y < top + 2 ? "b" : leaf > 0.7 ? "c" : leaf > 0.3 ? "d" : "e"); } } }
// Grass comes in fans, a few together, and then a good bit of nothing.
const FANS = [["..a...a..", "a..a.a..a", ".a.bab.a.", ".cabbbac.", "..dcbcd..", "...ddd..."], [".a..a.", "a.ab.a", ".babb.", ".cbbc.", "..dd.."], ["...a..a...", ".a..a.a..a", "a.aababa.a", ".babbbbab.", "..cdbbdc..", "...ddddd.."]];
export function fan(s, x, y, k, map) { const f = FANS[k % FANS.length]; s.rows(f, x - (f[0].length >> 1), y - f.length + 1, map); }
export function meadow(s, y0, y1, seed, ok) { const n = Math.round((s.w * (y1 - y0)) / 1500); for (let i = 0; i < n; i += 1) { const x = grain(i, 1, seed) * s.w, y = y0 + 4 + grain(i, 2, seed) * (y1 - y0 - 4); for (let k = 0; k < 1 + Math.floor(grain(i, 3, seed) * 3); k += 1) { const a = Math.round(x + (grain(i, k, seed + 5) - 0.5) * 26), b = Math.round(y + (grain(i, k, seed + 6) - 0.5) * 12); if (b < y1 && b > y0 + 3 && ok(a, b)) fan(s, a, b, Math.floor(grain(i, k, seed + 7) * 3)); } } }
export const swell = (x, y, k, seed = 21) => { const u = x / k, v = y / k, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b); return (grain(i, j, seed) * (1 - p) + grain(i + 1, j, seed) * p) * (1 - q) + (grain(i, j + 1, seed) * (1 - p) + grain(i + 1, j + 1, seed) * p) * q; };
// Light lies on grass in big patches: flat where it's bright, checkered where it isn't.
export function lawn(s, x, y) { const g = grain(x, y, 4), v = swell(x, y * 2.2, 46) * 1.5 - 0.35; s.set(x, y, g > 0.97 ? "a" : bayer(x, y) < v * 9 ? "c" : "b"); }
export function road(s, x, y) { const g = grain(x, y, 4); s.set(x, y, g > 0.93 ? "p" : g > 0.84 ? "o" : "n"); }
const BLOOM = [[".l.", "lkl", ".l."], [".k.", "kJk", ".k."], [".I.", "IGI", ".I."], [".t.", "tAt", ".t."]];
export function flowers(s, n, y0, y1, seed, ok) { for (let i = 0; i < n; i += 1) { const x = Math.floor(grain(i, 1, seed) * s.w); const y = Math.floor(y0 + grain(i, 2, seed) * (y1 - y0)); if (ok(x, y)) s.rows(BLOOM[Math.floor(grain(i, 3, seed) * BLOOM.length)], x - 1, y - 1); } }
export function tree(s, x, y, r) { s.rect(x - 1, y - r, 2, r, "g"); s.rect(x, y - r, 1, r, "h"); const cy = y - r * 1.9; for (let j = Math.floor(-r * 1.1); j <= r * 1.1; j += 1) for (let i = -r; i <= r; i += 1) { const d = (i / r) ** 2 + (j / (r * 1.1)) ** 2; if (d > 1 + (grain(i + 40, j + 40, x) - 0.6) * 0.3) continue; s.tone(x + i, Math.round(cy + j), d > 0.86 && i + j > 0 ? 0.99 : 0.42 + (i + j * 1.2) / (r * 3.4), "bcde", 1); } }
export function house(s, x, y, w, h, lit = true) {
  const rh = Math.round(w * 0.42);
  for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) s.set(x + i, y - h + j, i / w + half(x + i, j) * 0.35 < 0.62 ? "m" : "o");
  for (let j = 0; j < rh; j += 1) { const a = Math.round(-2 + (rh - 1 - j) * 0.55); for (let i = a; i < w - a; i += 1) s.set(x + i, y - h - rh + 1 + j, j % 3 === 2 ? "z" : i < w * 0.45 ? "A" : "y"); }
  s.rect(x + Math.round(w * 0.42), y - 5, 3, 5, "g"); for (const i of [2, w - 5]) s.rect(x + i, y - h + 2, 3, 3, lit ? "P" : "N");
  s.rect(x + w - 5, y - h - rh - 1, 2, 4, "w");
}
function sign(s, x, y) { s.rect(x, y - 15, 2, 15, "g"); s.rect(x + 1, y - 15, 1, 15, "h"); s.rect(x - 8, y - 15, 17, 7, "h"); s.rect(x - 7, y - 14, 15, 5, "j"); s.rect(x - 7, y - 10, 15, 1, "i"); s.rect(x + 9, y - 14, 1, 5, "h"); s.rect(x + 8, y - 14, 1, 5, "j"); s.rect(x + 10, y - 13, 1, 3, "h"); s.rect(x + 9, y - 13, 1, 3, "j"); for (const [a, b] of [[-5, 4], [0, 5]]) s.rect(x + a, y - 12, b, 1, "h"); }

/* ---------- leaves ---------- */

// Hedges, bushes and whole woods are heaps of round clumps, the nearer over
// the further, each lit from the upper left. mask(x, y) says how much a dot
// belongs to it (over 0.5 is in), r is the size of a clump. It comes back as
// a list of what's leaf and what tone, 0 for the outline up to 5 for the light.
export function heap(W, H, mask, { r = 8, seed = 1, calm = 0, lift = () => 0 } = {}) {
  const gx = r * 1.25, gy = r * 0.86, own = new Int32Array(W * H).fill(-1), balls = [];
  for (let j = -1; j * gy < H + r; j += 1) for (let i = -1; i * gx < W + r; i += 1) {
    const k = r * (0.82 + grain(i, j, seed + 2) * 0.42), x = (i + 0.5 + (j & 1) * 0.5 + (grain(i, j, seed) - 0.5) * 0.5) * gx, y = (j + 0.5 + (grain(i, j, seed + 1) - 0.5) * 0.45) * gy;
    if (mask(x, y + k * 0.35) <= 0.5) continue;
    // Smaller by the edge, so no leaf hangs out over ground you can stand on.
    let q = k; while (q > 3 && [[1.05, 0], [-1.05, 0], [0, 0.9], [0, -0.9], [0.75, 0.65], [-0.75, 0.65], [0.75, -0.65], [-0.75, -0.65]].some(([a, b]) => mask(x + a * q, y + b * q) <= 0.42)) q -= 1;
    if (q > 3) balls.push([x, y, q]);
  }
  balls.sort((a, b) => a[1] - b[1]);
  const near = (n, x, y) => { const [bx, by, k] = balls[n], u = (x + 0.5 - bx) / (k * 1.12), v = (y + 0.5 - by) / k; return u * u + v * v; };
  balls.forEach(([bx, by, k], n) => { for (let y = Math.max(0, Math.floor(by - k - 1)); y <= Math.min(H - 1, by + k + 1); y += 1) for (let x = Math.max(0, Math.floor(bx - k * 1.2 - 1)); x <= Math.min(W - 1, bx + k * 1.2 + 1); x += 1) if (near(n, x, y) * (0.78 + grain(x >> 1, y >> 1, seed + 9) * 0.56) < 1) own[y * W + x] = n; });
  const tone = new Int8Array(W * H).fill(-1), at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? -2 : own[y * W + x]);
  for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) {
    const n = own[y * W + x]; if (n < 0) { if (mask(x, y) > 0.5) tone[y * W + x] = 1; continue; }
    const [bx, by, k] = balls[n], u = (x + 0.5 - bx) / (k * 1.12), v = (y + 0.5 - by) / k, m = calm ? Math.max(0, Math.min(1, (mask(x, y) - 0.72) * 4)) * calm : 0;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => at(x + a, y + b) === -1 && mask(x + a, y + b) <= 0.5)) { tone[y * W + x] = 0; continue; }
    let l = 0.52 - u * 0.24 - v * 0.42 + lift(x, y); l = 0.46 + (l - 0.46) * (1 - m * 0.72);
    const notch = grain(x >> 1, y >> 1, seed + 5); if (notch > 0.82) l += 0.2 * (1 - m); else if (notch < 0.14) l -= 0.18 * (1 - m);
    const dn = at(x, y + 1), rt = at(x + 1, y); let q = Math.max(1, Math.min(5, 1 + Math.floor(l * 5 + half(x, y) * 0.9)));
    if ((dn !== n && dn >= 0) || (rt !== n && rt > n)) q = Math.max(1, q - 2);
    tone[y * W + x] = q;
  }
  return tone;
}

/* ---------- the title ---------- */

// Where everything goes, for a window this size. The page puts its buttons by it too.
export function titlePlan(w, h) {
  const tall = h > w * 0.95;
  const ground = h - Math.round(Math.max(46, Math.min(84, h * 0.2)));
  const tx = Math.round(w * (tall ? 0.73 : 0.78)); // the tower
  const logo = tall ? [Math.round(w / 2), Math.round(Math.max(20, h * 0.075))] : [Math.round(Math.max(98, w * 0.31)), Math.round(h * 0.1)];
  const top = tall ? Math.min(ground - 84, Math.max(logo[1] + 158, ground - 196)) : Math.max(26, ground - 176); // its lamp room
  const man = { x: Math.round(w * (tall ? 0.24 : 0.27)), r: Math.round(Math.min(tall ? w * 0.27 : 58, 62)) };
  return { tall, ground, tx, logo, top, man, base: ground - 26 };
}
const wind = (p, w, h, y) => { // the middle of the road, and half its width, at a height
  const u = Math.max(0, Math.min(1, (y - p.base) / (h - p.base))); const start = p.tx - 2, end = w * (p.tall ? 0.42 : 0.5);
  return [start + (end - start) * u ** 0.72 + Math.sin(u * 5.6) * w * 0.085 * (1 - u * 0.55), 1.4 + u ** 1.35 * (p.tall ? 21 : 24)];
};

const kept = new Map();
const still = (key, fn) => { if (!kept.has(key)) { if (kept.size > 24) kept.clear(); kept.set(key, fn()); } return kept.get(key); };

function dawnspire(s, p) {
  const { tx, top, base } = p, foot = base + 4;
  // its wings, low and far down
  stone(s, tx - 34, foot - 22, 76, 22); stone(s, tx - 32, foot - 40, 17, 24); roof(s, tx - 35, foot - 58, 23, 15); slot(s, tx - 25, foot - 30, false);
  stone(s, tx + 20, foot - 48, 20, 34); roof(s, tx + 17, foot - 68, 26, 17); slot(s, tx + 28, foot - 36, false);
  stone(s, tx - 14, top + 22, 28, foot - top - 22); stone(s, tx - 18, top + 18, 36, 8);
  s.rect(tx - 11, top + 2, 22, 13, "N"); for (const x of [-11, -4, 3, 10]) s.rect(tx + x, top + 2, 1, 13, "v"); s.rect(tx - 13, top + 13, 26, 2, "u"); // the light's out
  roof(s, tx - 16, top - 16, 32, 18); s.rect(tx, top - 24, 1, 8, "x"); s.rect(tx + 1, top - 24, 7, 4, "G"); s.rect(tx + 6, top - 23, 2, 2, "H");
  for (let y = top + 34, i = 0; y < foot - 30; y += 24, i += 1) slot(s, tx - 1, y, i === 0);
  s.rect(tx - 5, foot - 14, 11, 14, "x"); s.oval(tx, foot - 14, 5, 4, "x"); s.rect(tx - 4, foot - 13, 9, 13, "N"); s.oval(tx, foot - 13, 4, 3, "N");
}

// A hill with one crooked tree on it. Mostly you'd never look twice.
function pondman(s, x0, y0, r) {
  const tall = r * 0.86;
  for (let y = -Math.ceil(tall); y <= 0; y += 1) for (let x = -r; x <= r; x += 1) {
    const d = (Math.abs(x) / r) ** 2.3 + (Math.abs(y) / tall) ** 2.1; if (d > 1) continue;
    const edge = (Math.abs(x) / r) ** 2.3 + (Math.abs(y - 1.4) / tall) ** 2.1 > 1;
    if (edge) s.set(x0 + x, y0 + y, "a"); else s.tone(x0 + x, y0 + y, 0.24 + (x / r) * 0.34 + (y / tall) * 0.34 + 0.32, "bcde", 1);
  }
  const tx = Math.round(x0 + r * 0.3), ty = Math.round(y0 - tall * 0.93);
  s.rows(["....gg", "...gg.", "..gg..", ".gg...", ".gh...", "..gh..", "..ggh.", "...gh.", "..ggh.", "..ggh."], tx - 3, ty - 8);
  for (const [a, b, q] of [[5, -13, 6], [-3, -11, 4], [1, -17, 5]]) for (let j = -q; j <= q; j += 1) for (let i = -q - 1; i <= q + 1; i += 1) if ((i / (q + 1)) ** 2 + (j / (q * 0.8)) ** 2 <= 1) s.tone(tx + a + i, ty + b + j, 0.45 + (i + j * 1.4) / (q * 4), "bcde", 1);
  // his bell, on a bit of rope
  const bx = Math.round(x0 - r * 0.52), by = Math.round(y0 - tall * 0.42); s.rows([".g.....", "..g....", "...g...", "...kk..", "..kkkJ.", "..kkkJ.", ".kkkkJJ", "...K..."], bx, by);
}

export function title(ctx, t, { w, h, logo = null, hero = null, at = 0.5 }) {
  const p = titlePlan(w, h), key = `${w}x${h}`, s1 = t / 1000;
  const { ground, man, base } = p, far = (x) => base - 10 - Math.sin(x / 38 + 1) * 6 - Math.sin(x / 17 + 2) * 3;
  ctx.drawImage(still("sky" + key, () => { const s = new Sheet(w, h); sky(s, base + 6); heapcloud(s, Math.round(w * (p.tall ? 0.3 : 0.6)), base - (p.tall ? 34 : 24), Math.round(w * (p.tall ? 1.05 : 0.46)), Math.round((p.tall ? 0.52 : 0.4) * base), 5); return s.canvas(); }), 0, 0);
  // clouds, a dot at a time
  const puff = still("cloud1", () => { const s = new Sheet(28, 9); cloud(s, 12, 6); return s.canvas(); }), n = Math.max(5, Math.round((w * base) / 9000));
  for (let i = 0; i < n; i += 1) { const y = Math.round(p.tall ? h * 0.05 + grain(i, 2, 7) * base * 0.62 : 6 + grain(i, 2, 7) * base * 0.6); if (y > base * (p.tall ? 0.3 : 0.34)) continue; if (logo && p.tall && y > p.logo[1] - 14 && y < p.logo[1] + 84) continue; const x = Math.floor((grain(i, 1, 7) * (w + 60) + s1 * (0.9 + grain(i, 3, 7))) % (w + 60)) - 30; if (logo && !p.tall && Math.abs(x + 12 - p.logo[0]) < 112 && y > p.logo[1] - 14 && y < p.logo[1] + 84) continue; ctx.drawImage(puff, x, y); }
  ctx.drawImage(still("far" + key, () => { const s = new Sheet(w, h); hill(s, far, h, "cde", 26); for (let i = 0; i < w / 26; i += 1) { const x = Math.round(i * 26 + grain(i, 4, 3) * 18); if (Math.abs(x - p.tx) > 50) tree(s, x, Math.round(far(x)) + 2, 3 + Math.floor(grain(i, 5, 3) * 2)); } dawnspire(s, p); return s.canvas(); }), 0, 0);
  // the green he sits on, Wick, and the road coming down through it
  ctx.drawImage(still("green" + key, () => {
    const s = new Sheet(w, h);
    const on = (x, y) => { if (y < base) return false; const [m, q] = wind(p, w, h, y); return Math.abs(x - m) < q; };
    // the slope the road comes down, right of him
    for (let x = 0; x < w; x += 1) { const y1 = Math.round(base + 4 + Math.sin(x / 21) * 1.6); for (let y = y1; y < ground + 8; y += 1) if (on(x, y)) road(s, x, y); else if (y === y1) s.set(x, y, "a"); else s.tone(x, y, 0.16 + (y - y1) / 60, "bcd", 1); }
    const wx = Math.min(w - 20, p.tx + (p.tall ? 20 : 40)); // Wick, at the side of the road
    [[-12, 15, 15, 9], [p.tall ? 6 : 10, 17, 13, 8], [p.tall ? 99 : 28, 13, 14, 9]].forEach(([a, b, c, d]) => house(s, wx + a, base + b, c, d));
    return s.canvas();
  }), 0, 0);
  // He breathes about twice a minute. Now and then he has a look.
  const y0 = ground + 2, up = Math.sin(s1 * 0.5) > 0.4 ? 1 : 0, R = man.r;
  ctx.drawImage(still("man" + key, () => { const s = new Sheet(R * 2 + 24, R + 40); pondman(s, R + 8, R + 38, R); return s.canvas(); }), man.x - R - 8, y0 - R - 38 - up);
  const dot = (x, y, c, a = 1, b = 1) => { ctx.fillStyle = INK[c]; ctx.fillRect(Math.round(x), Math.round(y), a, b); };
  const ey = y0 - Math.round(R * 0.5) - up, u = s1 % 26, open = u > 9 && u < 14 && !(u > 11.4 && u < 11.55);
  for (const x of [man.x - 9, man.x + 5]) if (open) { dot(x - 1, ey - 1, "f", 5, 4); dot(x, ey, "P", 3, 2); dot(x + (u > 11.5 ? 2 : 0), ey, "N", 1, 2); } else dot(x, ey + 1, "f", 4, 1);
  ctx.drawImage(still("near" + key, () => {
    const s = new Sheet(w, h);
    const on = (x, y) => { const [m, q] = wind(p, w, h, y); return Math.abs(x - m) < q; };
    // the hedge: one heap of clumps, lower and rounder where the road goes through
    const gapped = (x, y) => Math.abs(x - wind(p, w, h, y)[0]) - wind(p, w, h, y)[1];
    const line = heap(w, h, (x, y) => (y > ground - 4 - Math.sin(x / 31) * 1.6 - Math.sin(x / 11) * 1 && y < ground + 7 && gapped(x, y) > 8 + Math.max(0, ground + 2 - y) * 1.6 ? 1 : 0), { r: 7, seed: 3, lift: (x, y) => (ground - 1 - y) * 0.028 });
    for (let y = ground + 8; y < h; y += 1) for (let x = 0; x < w; x += 1) if (on(x, y)) road(s, x, y); else lawn(s, x, y);
    for (let y = ground - 5; y < ground + 8; y += 1) for (let x = 0; x < w; x += 1) if (on(x, y)) road(s, x, y); else if (!s.px[y * w + x] || Math.abs(x - wind(p, w, h, y)[0]) < wind(p, w, h, y)[1] + 3) lawn(s, x, y);
    for (let y = ground - 16; y < ground + 14; y += 1) for (let x = 0; x < w; x += 1) { const q = line[y * w + x]; if (q >= 0) s.set(x, y, "fedcba"[q]); else if (y > ground && !on(x, y) && line[(y - 3) * w + x] >= 0 && bayer(x, y) < 9) s.set(x, y, "d"); }
    meadow(s, ground + 14, h - 3, 5, (x, y) => !on(x, y) && !on(x - 6, y) && !on(x + 6, y));
    flowers(s, Math.round((w * (h - ground)) / 420), ground + 14, h - 4, 11, (x, y) => !on(x - 3, y) && !on(x + 3, y));
    const sy = Math.round(ground + (h - ground) * 0.62), [m, q] = wind(p, w, h, sy); sign(s, Math.round(m + q + 9), sy);
    return s.canvas();
  }), 0, 0);
  // smoke from two chimneys, and a paper bird on its way down
  const b = (s1 % 15) / 15; if (b < 0.62) { const x = p.tx - 4 - b * w * 0.8 + Math.sin(b * 22) * 9, y = p.top + 34 + b * b * (ground - p.top) * 1.3, f = Math.floor(s1 * 7) % 2; dot(x, y, "l", 5, 1); dot(x + 1, y + (f ? -1 : 1), "t", 3, 1); dot(x + 2, y + (f ? -2 : 2), "t", 1, 1); }
  if (hero) { const y = ground + (h - ground) * (1 - at); hero(ctx, Math.round(wind(p, w, h, y)[0]), Math.round(y), s1); }
  if (logo) ctx.drawImage(logo, p.logo[0] - (logo.width >> 1), p.logo[1] - 8);
}
