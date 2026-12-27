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

// Two pictures of the same place out of the owner's own scenes: the long road
// and the tower at the end of it, by day with nobody home, and at night with
// every lamp lit (tools/dawnspire-art/lift/scenes.py). 1600 by 960 dots, and
// the tip of the tower's at TIP. The window cuts its piece out.
const TIP = [800, 330], HIGH = 960;
const pictures = {};
const picture = (n) => { if (!pictures[n]) { const im = new Image(); pictures[n] = im; im.dots = true; im.src = new URL(`../../img/game/title-${n}.png?v=k3`, import.meta.url).href; } const im = pictures[n]; return im.complete && im.naturalWidth ? im : null; };
picture("day"); picture("name");
export const titleHere = () => Promise.all(["day", "name"].map((n) => pictures[n].decode().catch(() => {})));
// Where everything goes, for a window this size. The page puts its buttons by it too.
export function titlePlan(w, h, D = 1.5) {
  const tall = h > w * 0.95, W = Math.ceil(w * D), H = Math.ceil(h * D);
  const logo = tall ? [Math.round(w / 2), Math.round(Math.max(20, h * 0.075))] : [Math.round(Math.max(98, w * 0.27)), Math.round(h * 0.1)];
  const x = Math.round(W * (tall ? 0.5 : 0.68)); let y = Math.max(H - (HIGH - TIP[1]), Math.min(TIP[1], tall ? H - 460 : Math.max(26, H - 480)));
  // A short phone hasn't room for the name, the buttons and the tower one under another. The tower stands between them, then.
  const between = tall && y < (logo[1] + 150) * D; if (between) y = Math.max(H - (HIGH - TIP[1]), Math.round((logo[1] + 50) * D));
  return { tall, logo, menu: between ? Math.round((y + 128) / D) : logo[1] + 50, W, H, D, at: [x - TIP[0], y - TIP[1]], ground: Math.round((y + 336) / D), tx: Math.round(x / D), top: Math.round(y / D) };
}
// o.lit: how much of the light's on, from 0 to 1. at: how far up the road they are.
export function title(ctx, t, { w, h, logo = null, hero = null, at = 0.5, lit = 0 }) {
  const D = ctx.D || 1, p = titlePlan(w, h, D), day = picture("day"), s1 = t / 1000, [X, Y] = p.at;
  const put = (x, y, c, a = 1, b = 1) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x) / D, Math.round(y) / D, a / D, b / D); };
  // On a very wide window the ends come round again, turned over.
  const lay = (im) => { ctx.save(); ctx.drawImage(im, X / D, Y / D); if (X > 0) { ctx.save(); ctx.translate(X / D, 0); ctx.scale(-1, 1); ctx.drawImage(im, 0, Y / D); ctx.restore(); } if (X + 1600 < p.W) { ctx.save(); ctx.translate((X + 3200) / D, 0); ctx.scale(-1, 1); ctx.drawImage(im, 0, Y / D); ctx.restore(); } ctx.restore(); };
  if (!day) { ctx.fillStyle = "#5a98de"; ctx.fillRect(0, 0, w, h); } else if (lit < 1) lay(day);
  const night = lit > 0 && picture("night");
  if (night) lay(night);
  // Birds round the tower, or its light, and the road's lamps.
  if (!night) for (let i = 0; i < 5; i += 1) { const a = s1 * (0.16 + i * 0.02) + i * 1.9, x = X + TIP[0] + Math.cos(a) * (70 + i * 16), y = Y + TIP[1] + 34 + Math.sin(a * 1.3) * 18 + i * 5, up = Math.sin(s1 * 7 + i * 2) > 0 ? 1 : -1; put(x - 2, y - up, "#34507c", 2); put(x, y, "#34507c"); put(x + 1, y - up, "#34507c", 2); }
  else for (let i = 0; i < 26; i += 1) { const a = Math.sin(s1 * 2 + i * 2.4); if (a > 0.5) put(X + 560 + grain(i, 1, 5) * 480, Y + TIP[1] + 130 + grain(i, 2, 5) * 190, a > 0.8 ? "#fff4c0" : "#f0b048"); }
  // The big rock by the road. Now and then it has a look.
  const u = s1 % 26, rx = X + TIP[0] + 146, ry = Y + TIP[1] + 306; if (u > 9 && u < 14 && !(u > 11.4 && u < 11.55)) for (const q of [0, 9]) { put(rx + q - 1, ry - 1 - (q ? 2 : 0), "#3c4256", 5, 4); put(rx + q, ry - (q ? 2 : 0), "#ffe9a0", 3, 2); put(rx + q + (u > 11.5 ? 2 : 0), ry - (q ? 2 : 0), "#1a1830", 1, 2); }
  if (hero) { // The road's middle: up from the bottom of the window, round the bend by the lamps, no further.
    const y0 = p.H + 10, y1 = Y + TIP[1] + 300, v = Math.max(-0.2, Math.min(1, at)), y = Math.min(v > 0.4 ? p.H - 8 : 1e4, y0 + (y1 - y0) * v), q = Math.max(0, Math.min(1, (y - Y - TIP[1] - 290) / 60)), x = X + TIP[0] + (1 - q) * 4 - q * 66 - 4;
    hero(ctx, Math.round(x / D), Math.round(y / D), s1);
  }
  const mine = logo && picture("name"); if (mine) ctx.drawImage(mine, p.logo[0] - Math.round(mine.width / D / 2), p.logo[1] - 10);
}
