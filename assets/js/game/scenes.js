/*
  Lamplight Keep: the big pictures.

  Two kinds. What's behind a fight, one for each place on the road; and
  the painted scenes the story is told over, which are wider than the
  screen so there's somewhere for the camera to drift. A scene is a pile
  of layers, and the near ones slide further than the far ones.
*/

import { Surface, IDX, bayer, grain, mulberry32 } from "./pixels.js?v=k3";
import { Cel } from "./cel.js?v=k3";
import { R, step, fog, near, prop, house, lamp, piece } from "./grounds.js?v=k3";
import { marenBig, hero, maren, drawSmall, YOU } from "./people.js?v=k3";
import { draw } from "./beasts.js?v=k3";

const paintAll = (s, fn) => { for (let y = 0; y < s.h; y += 1) for (let x = 0; x < s.w; x += 1) { const c = fn(x, y); if (c) s.px[y * s.w + x] = c; } return s; };
const layer = (w, h, fn) => { const s = new Surface(w, h); fn(s); return s; };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ridge = (x, k, size, tall) => (fog(x / size, k, k * 7 + 1) * 0.75 + fog(x / (size * 0.3), k, k * 7 + 2) * 0.25) * tall;

/* ---------- skies ---------- */

// Bands of colour from the top down, with cloud pulled across them.
function sky(s, floor, bands, { stars = 0, cloud = 0, cloudRamp = "purple", salt = 1 } = {}) {
  paintAll(s, (x, y) => {
    if (y >= floor) return 0;
    const t = (y / floor) * (bands.length - 1) + ((bayer(x, y) - 7.5) / 16) * 0.95;
    let c = bands[clamp(Math.round(t), 0, bands.length - 1)];
    if (stars && grain(x, y, 40 + salt) > 1 - stars * (1 - y / floor)) c = grain(x, y, 41) > 0.7 ? "glow4" : "purple3";
    if (cloud) { const v = fog(x / 34, y / 8, 50 + salt); if (v > 1 - cloud) return step(R[cloudRamp], (v - 1 + cloud) * 1.9 + 0.12 + (y / floor) * 0.2, x, y); }
    return IDX[c];
  });
}
const disc = (s, cx, cy, r, ramp, { bite = 0 } = {}) => {
  for (let y = Math.floor(-r * 2.4); y <= r * 2.4; y += 1) for (let x = Math.floor(-r * 2.4); x <= r * 2.4; x += 1) {
    const d = Math.hypot(x, y) / r;
    const X = Math.round(cx + x); const Y = Math.round(cy + y);
    if (d <= 1) { if (bite && Math.hypot(x - bite, y + bite * 0.4) < r * 0.92) continue; const m = fog((x + 50) / 6, (y + 50) / 6, 77); s.set(X, Y, step(R[ramp] || [0, 1, 2, 3, 4].map((i) => IDX[`${ramp}${i}`]), 0.86 - (m > 0.58 ? 0.2 : 0) - d * 0.06, X, Y)); } else if (d < 2.4 && bayer(X, Y) < (2.4 - d) * 4.4 - 1) { const c = s.get(X, Y); if (c && LIFT[c]) s.set(X, Y, LIFT[c]); }
  }
};
const LIFT = [];
for (const [k, i] of Object.entries(IDX)) { const m = /^([a-z]+)([0-3])$/.exec(k); if (m) LIFT[i] = IDX[`${m[1]}${Number(m[2]) + 1}`]; }
const DROP = [];
for (const [k, i] of Object.entries(IDX)) { const m = /^([a-z]+)([1-4])$/.exec(k); if (m) DROP[i] = IDX[`${m[1]}${Number(m[2]) - 1}`]; }

// Hills in a line, from a height function.
const hills = (s, base, k, size, tall, ramp, v, more) => paintAll(s, (x, y) => { const top = base - ridge(x, k, size, tall); if (y < top) return 0; const d = y - top; return more ? more(x, y, d) : step(R[ramp], v + (d < 1.5 ? 0.2 : 0) - Math.min(0.2, d / 160) + (fog(x / 7, y / 5, k + 20) - 0.5) * 0.24, x, y); });

// The ground in front, going away from you.
const ground = (s, floor, fn) => { const { w, h } = s; for (let y = floor; y < h; y += 1) { const depth = (y - floor + 1) / (h - floor); const z = 5.4 / (depth + 0.34); for (let x = 0; x < w; x += 1) { const u = ((x - w / 2) * z) / 64; const c = fn(x, y, u, z, depth); if (c) s.px[y * w + x] = c; } } };

const castleFar = (s, x, y, k = 1, lit = true) => { // a long way off
  const box = (a, b, w, h) => s.rect(Math.round(x + a * k), Math.round(y - b * k), Math.max(1, Math.round(w * k)), Math.round(h * k), "shade0");
  box(-22, 12, 44, 12); box(-19, 20, 7, 20); box(12, 24, 7, 24); box(-4, 46, 9, 46); box(-6, 47, 13, 4); box(-24, 15, 5, 15); box(20, 16, 5, 16);
  for (const [a, b, w] of [[-15.5, 28, 9], [15.5, 33, 9], [0.5, 60, 13]]) for (let j = 0; j < w * k; j += 1) { const half = (j / 1.9); s.rect(Math.round(x + a * k - half / 2), Math.round(y - b * k + j), Math.max(1, Math.round(half)), 1, "shade0"); }
  if (lit) for (const [a, b] of [[-17, 14], [14, 15], [0, 30], [-8, 8], [6, 7]]) s.set(Math.round(x + a * k), Math.round(y - b * k), "ember3");
};

/* ---------- behind a fight ---------- */

const BACK = {
  kingdom(s, w, h, f) {
    sky(s, f, ["blue1", "blue2", "blue3", "ice3", "gold4"], { cloud: 0.36, cloudRamp: "ice" });
    hills(s, f - 6, 3, 40, 26, "moss", 0.5); castleFar(s, w * 0.8, f - 22, 0.6, false);
    hills(s, f + 2, 5, 26, 14, "leaf", 0.5);
    ground(s, f, (x, y, u, z) => step(R.floor, 0.5 + (fog(u * 1.4, z * 4, 5) - 0.5) * 0.5 + (grain(x, y, 6) > 0.94 ? 0.2 : 0), x, y));
  },
  desert(s, w, h, f) {
    sky(s, f, ["wine1", "red1", "orange1", "orange2", "gold3", "gold4"], { cloud: 0.34, cloudRamp: "wine" });
    disc(s, w * 0.72, f - 20, 13, "gold");
    paintAll(s, (x, y) => { // tables of rock, and the haze at their feet
      const n = Math.floor(x / 34); const u = x - n * 34; const t = 12 + grain(n, 1, 9) * 26; const l = 4 + grain(n, 2, 9) * 9; const top = f - t; if (grain(n, 3, 9) < 0.3 || u < l - (y - top) * 0.16 || u > 34 - l * 0.6 + (y - top) * 0.16 || y < top || y >= f) return 0;
      return step(R.wall, 0.34 + (u < l + 5 ? 0.18 : 0) + Math.sin(y * 0.9 + grain(n, 4, 9) * 9) * 0.06 - (u > 24 ? 0.14 : 0), x, y);
    });
    hills(s, f + 2, 4, 30, 10, "floor", 0.46);
    ground(s, f, (x, y, u, z, d) => step(R.floor, 0.4 + d * 0.16 + Math.sin(z * 5 + u * 0.8 + fog(u, z, 5) * 5) * 0.09 + (fog(u * 0.8, z * 2, 7) - 0.5) * 0.4, x, y));
  },
  seaside(s, w, h, f) {
    sky(s, f - 14, ["steel0", "steel1", "steel1", "steel2", "steel3", "gold4"], { cloud: 0.5, cloudRamp: "steel" });
    paintAll(s, (x, y) => (y < f - 14 || y >= f + 2 ? 0 : y === f - 14 ? IDX.soft3 : step(R.soft, 0.34 + (Math.sin(y * 1.9 + fog(x / 16, y, 6) * 7) > 0.72 ? 0.36 : 0), x, y)));
    paintAll(s, (x, y) => { const top = f - 44 + Math.max(0, (x - w * 0.2) * 1.1) + (fog(x / 6, 1, 8) - 0.5) * 9; if (y < top || y > f || x > w * 0.36) return 0; const n = near(x, y, 9, 31); return y - top < 3 ? step(R.moss, 0.6, x, y) : step(R.wall, 0.44 - n.dx * 0.4 - (n.gap < 0.1 ? 0.2 : 0), x, y); });
    const lx = Math.round(w * 0.1); s.rect(lx - 4, f - 74, 9, 32, "bone2"); s.rect(lx + 1, f - 74, 4, 32, "bone1"); for (const i of [0, 12, 24]) s.rect(lx - 4, f - 72 + i, 9, 5, "red1"); s.rect(lx - 6, f - 76, 13, 2, "shade1"); s.rect(lx - 3, f - 82, 7, 6, "ember3"); s.rect(lx - 5, f - 85, 11, 3, "red1");
    ground(s, f, (x, y, u, z, d) => (d < 0.09 + Math.sin(x / 11) * 0.03 ? (d < 0.05 ? IDX.soft3 : IDX.soft4) : step(R.floor, 0.3 + Math.min(0.3, d * 0.8) + (fog(u, z * 3, 5) - 0.5) * 0.36 + (grain(x, y, 6) > 0.96 ? -0.24 : 0), x, y)));
  },
  forest(s, w, h, f) {
    paintAll(s, (x, y) => (y >= f + 3 ? 0 : step(R.floor, 0.42 - Math.abs(x - w * 0.5) / w * 0.7 + (fog(x / 13, y / 22, 5) - 0.5) * 0.3 - (y < 14 ? 0.16 : 0), x, y)));
    for (const [k, dark, wide] of [[1, 1, 4], [2, 0, 8]]) for (let n = -1; n < w / (k * 17) + 1; n += 1) {
      const x0 = n * k * 17 + grain(n, k, 21) * 14; const half = wide * (0.6 + grain(n, k, 22) * 0.6); if (k === 2 && Math.abs(x0 - w / 2) < w * 0.22) continue;
      for (let y = 0; y < f + 3 + k * 3; y += 1) { const flare = Math.max(0, y - f + 9) * 0.5; const bend = Math.sin(y / 19 + n) * 2; for (let x = -half - flare; x <= half + flare; x += 1) { const X = Math.round(x0 + x + bend); if (X < 0 || X >= w) continue; s.set(X, y, dark ? step(R.wall, 0.24 - x / half * 0.08, X, y) : step(R.bark, 0.3 - (x / half) * 0.22 + (grain(X, y >> 3, 23) - 0.5) * 0.22, X, y)); } }
    }
    for (const c of [0.34, 0.52, 0.66]) for (let y = 0; y < f + 14; y += 1) for (let x = 0; x < 13; x += 1) { const X = Math.round(w * c - y * 0.42 + x); if (bayer(X, y) < 4 && LIFT[s.get(X, y)]) s.set(X, y, LIFT[s.get(X, y)]); } // light, coming down
    for (let n = 0; n < 9; n += 1) { const x = grain(n, 1, 25) * w; const y = 16 + grain(n, 2, 25) * (f - 34); s.set(Math.round(x), Math.round(y), "gold4"); s.set(Math.round(x) + 2, Math.round(y), "gold4"); } // eyes
    paintAll(s, (x, y) => { const e = 15 + ridge(x, 6, 17, 15) - Math.abs(x - w / 2) * -0.05; if (y > e) return 0; const n = near(x, y, 7, 26); return step(R.wall, 0.34 - n.dy * 0.5 - n.dx * 0.3 - (e - y < 2 ? 0.16 : 0), x, y); });
    ground(s, f + 2, (x, y, u, z, d) => step(R.floor, 0.34 + (fog(u * 1.3, z * 3, 5) - 0.5) * 0.6 + (grain(x >> 1, y, 6) - 0.5) * 0.16 + d * 0.08, x, y));
  },
  field(s, w, h, f) {
    sky(s, f, ["purple0", "purple1", "purple1", "pink1", "orange2", "orange3"], { stars: 0.016, cloud: 0.4, cloudRamp: "wine", salt: 3 });
    disc(s, w * 0.24, f - 40, 9, "bone");
    hills(s, f - 3, 6, 50, 20, "purple", 0.2); castleFar(s, w * 0.66, f - 12, 1.05);
    hills(s, f + 2, 8, 30, 8, "wall", 0.36);
    paintAll(s, (x, y) => { const t = f - 6 - grain(x, 1, 27) * 6; return y > t && y < f + 4 ? step(R.floor, 0.34 + (f - y) / 22 + (grain(x, y >> 2, 28) - 0.5) * 0.2, x, y) : 0; });
    ground(s, f + 3, (x, y, u, z, d) => step(R.floor, 0.3 + d * 0.12 + Math.abs(Math.sin(u * 2.3)) * 0.16 + (grain(x, y >> 2, 6) - 0.5) * 0.3, x, y));
  },
  halls(s, w, h, f) {
    paintAll(s, (x, y) => { if (y >= f) return 0; if (y > f - 20) { const u = x % 16; return y === f - 20 || y === f - 19 ? R.trim[y === f - 20 ? 3 : 1] : u < 1 ? R.bark[0] : step(R.bark, (u > 3 && u < 13 && y > f - 16 && y < f - 4 ? 0.36 : 0.5) - (u > 11 ? 0.12 : 0), x, y); } const d = Math.abs((x % 14) - 7) + Math.abs((y % 12) - 6); return step(R.wall, d === 4 || d === 5 ? 0.44 : 0.3, x, y); });
    for (const c of [0.13, 0.5, 0.87]) { const x0 = Math.round(w * c); for (let y = 4; y < f - 26; y += 1) { const half = y < 14 ? Math.sqrt(Math.max(0, 1 - ((14 - y) / 11) ** 2)) * 13 : 13; for (let x = -15; x <= 15; x += 1) { const X = x0 + x; if (Math.abs(x) <= half) s.set(X, y, x === 0 || (y - 14) % 13 === 0 ? "trim1" : step(R.blue, 0.3 - y / f * 0.16 + (grain(X, y, 31) > 0.985 ? 0.7 : 0), X, y)); else if (Math.abs(x) <= half + 2) s.set(X, y, "trim2"); } } if (c === 0.5) disc(s, x0 + 5, 19, 5, "bone"); s.rect(x0 - 17, f - 26, 35, 2, "trim3"); }
    for (const c of [0.31, 0.69]) { const x0 = Math.round(w * c); for (let y = 0; y < f; y += 1) for (let x = -6; x <= 6; x += 1) { const cap = y > f - 6 || y < 5; if (!cap && Math.abs(x) > 4) continue; s.set(x0 + x, y, step(R.stone, 0.52 - x * 0.06 - (x % 3 === 0 ? 0.1 : 0), x0 + x, y)); } s.rect(x0 - 4, f - 56, 9, 22, "soft1"); s.rect(x0 - 3, f - 56, 5, 22, "soft2"); s.rect(x0 - 2, f - 49, 4, 5, "gold3"); for (let i = 0; i < 4; i += 1) s.rect(x0 - 4 + i, f - 34 + i, 9 - i * 2, 1, "soft1"); }
    ground(s, f, (x, y, u, z, d) => { const half = 1.9; if (Math.abs(u) < half) { const e = half - Math.abs(u); return e < 0.14 ? R.trim[3] : e < 0.26 ? R.trim[1] : step(R.soft, 0.32 + d * 0.12 + ((Math.floor(z * 3) + Math.floor(u * 3)) % 2 ? 0.08 : 0), x, y); } return (Math.floor(z * 1.6) + Math.floor(u * 1.1)) % 2 ? step(R.floor, 0.36 + d * 0.1, x, y) : step(R.floor, 0.54 + d * 0.1, x, y); });
  },
  cellars(s, w, h, f) {
    paintAll(s, (x, y) => { if (y >= f) return 0; const r = Math.floor(y / 8); const bx = x + (r % 2) * 8; if (y % 8 === 0 || bx % 16 === 0) return R.wall[0]; return step(R.wall, 0.34 + (y % 8 === 1 ? 0.14 : 0) + (grain(Math.floor(bx / 16), r, 33) - 0.5) * 0.2 + (fog(x / 8, y / 8, 34) - 0.5) * 0.3 - y / f * 0.05, x, y); });
    for (const c of [0.2, 0.5, 0.8]) { const x0 = Math.round(w * c); for (let y = 12; y < f; y += 1) for (let x = -19; x <= 19; x += 1) { const d = y > 32 ? Math.abs(x) / 16 : Math.hypot(x / 16, (y - 32) / 19); if (d < 1) s.set(x0 + x, y, step(R.shade, 0.12 + (y / f) * 0.12, x0 + x, y)); else if (d < 1.18) s.set(x0 + x, y, step(R.wall, 0.56 - (Math.floor(Math.atan2(y - 32, x) * 5 + y / 7) % 2 ? 0.14 : 0), x0 + x, y)); } if (c === 0.5) for (let x = -14; x <= 14; x += 5) s.rect(x0 + x, 16 + Math.abs(x) * 0.5, 1, f, "steel1"); else for (const e of [-4, 4]) { s.rect(x0 + e, 40, 2, 1, "ember3"); } }
    for (const [c, l] of [[0.35, 26], [0.66, 33]]) { const x0 = Math.round(w * c); s.rect(x0 - 2, 0, 5, l, "steel1"); s.rect(x0 - 2, 0, 1, l, "steel2"); s.rect(x0 - 4, l, 9, 4, "steel2"); s.rect(x0 - 4, l + 4, 9, 1, "steel0"); for (let y = l + 5; y < f + 4; y += 1) { s.set(x0 + (y % 5 ? 0 : 1), y, "soft3"); s.set(x0 + 1, y, y % 3 ? "soft2" : "soft4"); s.set(x0 - 1, y, "soft2"); } }
    ground(s, f, (x, y, u, z, d) => { const wet = fog(u * 0.7, z * 2, 35); if (wet > 0.58) return step(R.soft, 0.24 + (Math.sin(z * 8 + u * 2) > 0.8 ? 0.4 : 0), x, y); const a = Math.floor(z * 2.2); const b = Math.floor(u * 1.2 + (a % 2) * 0.5); return z * 2.2 - a < 0.09 || u * 1.2 + (a % 2) * 0.5 - b < 0.05 ? R.floor[0] : step(R.floor, 0.4 + d * 0.1 + (grain(b, a, 36) - 0.5) * 0.24, x, y); });
  },
  tower(s, w, h, f) {
    sky(s, f, ["shade0", "shade1", "shade1", "purple1", "purple1", "purple2"], { stars: 0.03, cloud: 0.34, cloudRamp: "purple", salt: 6 });
    disc(s, w * 0.5, 26, 17, "bone");
    paintAll(s, (x, y) => { // a wall that's mostly window
      if (y >= f) return 0; const c = Math.abs(((x + w * 2 - w / 2 + 34) % 68) - 34); const arch = y > 34 ? c / 27 : Math.hypot(c / 27, (y - 34) / 33); if (y < f - 14 && arch < 0.94) return c < 1 || (y % 21 === 0) ? R.trim[1] : 0; if (y < f - 14 && arch < 1.05) return R.trim[2]; const r = Math.floor(y / 7); const bx = x + (r % 2) * 7; return y % 7 === 0 || bx % 14 === 0 ? R.wall[0] : step(R.wall, 0.34 + (y % 7 === 1 ? 0.12 : 0) + (grain(Math.floor(bx / 14), r, 37) - 0.5) * 0.2, x, y);
    });
    ground(s, f, (x, y, u, z, d) => { const r = Math.hypot(u, (z - 6) * 0.9); return Math.abs(r - 2.6) < 0.09 || Math.abs(r - 2.2) < 0.05 ? R.trim[3] : (Math.floor(z * 1.5) + Math.floor(u)) % 2 ? step(R.floor, 0.34 + d * 0.1, x, y) : step(R.floor, 0.5 + d * 0.1, x, y); });
  },
};

export function backdrop(look, w, h, floor) {
  const s = new Surface(w, h, "ink");
  BACK[look](s, w, h, floor);
  // Darker toward the corners.
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const d = Math.hypot((x - w / 2) / (w * 0.62), (y - h * 0.46) / (h * 0.72)); const b = bayer(x, y); for (let n = 0; n < 3; n += 1) if ((d - 0.78 - n * 0.2) * 40 > b) { const at = y * w + x; s.px[at] = DROP[s.px[at]] || s.px[at]; } }
  return s;
}

/* ---------- the story's pictures ---------- */

const SC = 1;
const pic = (w, h, fn, { ox = w / 2, oy = h, scale = SC, mode = "warm" } = {}) => { const c = new Cel(w, h, Math.round(ox), Math.round(oy), scale, mode); fn(c); return c.s; };
const REST = { t: 0, step: 0, w: 0, s: 0, h: 0, c: 0, blink: 0, talk: 0, mad: 0, smile: 0, look: 0, u: 0, g: 0, f: 0 };
const flat = { curve: false };

// Each: { look, wide (how much wider than the screen), make(w, h) -> layers }
// A layer: { s, z (0 stays put, 1 moves with the camera), x, y } or a
// draw(buf, tick, shift) for the parts that move.
const stars = (buf, tick, n, w, h, salt) => { for (let i = 0; i < n; i += 1) if ((tick + i * 53) % 260 < 190) buf.set(Math.floor(grain(i, 1, salt) * w), Math.floor(grain(i, 2, salt) * h), i % 5 ? "purple3" : "glow4"); };
const flicker = (tick) => (tick >> 3) % 4;

export const SCENES = {
  // Home, at the hour the lamps go on.
  home: { look: "kingdom", wide: 1.5, make(w, h) {
    const f = Math.round(h * 0.62);
    const far = layer(w, h, (s) => { sky(s, f + 6, ["purple0", "purple1", "wine2", "pink2", "orange3", "gold4"], { stars: 0.02, cloud: 0.42, cloudRamp: "wine", salt: 9 }); disc(s, w * 0.2, h * 0.2, 9, "bone"); hills(s, f + 2, 11, 60, 34, "purple", 0.24); castleFar(s, w * 0.86, f - 22, 0.9, false); });
    const mid = layer(w, h, (s) => { hills(s, f + 12, 13, 44, 26, "moss", 0.36); for (let i = 0; i < 15; i += 1) { const x = w * (0.1 + 0.055 * i) + grain(i, 1, 61) * 9; const y = f + 6 - ridge(x, 13, 44, 26) + 8 + (i % 3) * 5; const k = 8 + (i % 3) * 2; s.rect(Math.round(x), Math.round(y - k * 0.6), k, Math.round(k * 0.7), i % 2 ? "bark1" : "paper1"); for (let j = 0; j < k * 0.7; j += 1) s.rect(Math.round(x - 1 + j * 0.8), Math.round(y - k * 0.6 - j), Math.max(1, Math.round(k + 2 - j * 1.6)), 1, ["red1", "blue1", "purple1"][i % 3]); s.rect(Math.round(x + k * 0.35), Math.round(y - k * 0.36), 2, 2, "ember3"); } });
    const nearby = layer(w, h, (s) => { hills(s, h + 4, 17, 50, 26, "leaf", 0.3, (x, y, d) => step(R.leaf, 0.3 + (d < 2 ? 0.2 : 0) + (fog(x / 5, y / 4, 63) - 0.5) * 0.4, x, y)); [[0.08, 0], [0.7, 1], [0.94, 3]].forEach(([c, n]) => { const q = house(n); s.blit(q, Math.round(w * c - q.w / 2), h - q.h + 6); }); const t = prop("kingdom", "o", 3, 4); s.blit(t, Math.round(w * 0.24), h - t.h + 4); });
    return [{ s: far, z: 0.1 }, { s: mid, z: 0.45 }, { s: nearby, z: 1 }, { draw: (buf, tick) => { for (let i = 0; i < 9; i += 1) { const t = (tick / 200 + i * 0.31) % 1; const x = Math.round(buf.w * (0.12 + i * 0.1) + Math.sin(t * 9 + i) * 5); const y = Math.round(buf.h * 0.78 - t * 40); if (bayer(x, y) < 12 - t * 13) buf.rect(x, y, 2, 2, "purple2"); } }, lights: () => [] }];
  } },
  // Her window, and a bird made of paper.
  window: { look: "tower", wide: 1.18, make(w, h) {
    const far = layer(w, h, (s) => { sky(s, h, ["shade0", "shade1", "purple0", "purple1", "purple1"], { stars: 0.03, cloud: 0.4, cloudRamp: "purple", salt: 4 }); disc(s, w * 0.68, h * 0.26, 19, "bone"); hills(s, h + 2, 21, 70, 40, "shade", 0.16); });
    const k = Math.min(1.05, h / 128);
    const frame = layer(w, h, (s) => paintAll(s, (x, y) => { const c = (x - w * 0.5) / (h * 0.62); const d = y < h * 0.42 ? Math.hypot(c, (y - h * 0.42) / (h * 0.4)) : Math.abs(c); if (d < 1) return 0; if (d < 1.09) return step(R.trim, 0.66 - c * 0.2, x, y); const r = Math.floor(y / 9); const bx = x + (r % 2) * 9; return y % 9 === 0 || bx % 18 === 0 ? R.wall[0] : step(R.wall, 0.3 + (y % 9 === 1 ? 0.12 : 0) + (grain(Math.floor(bx / 18), r, 71) - 0.5) * 0.18, x, y); }));
    const poses = {};
    return [{ s: far, z: 0.15 }, { s: frame, z: 0.75 }, { z: 1, draw: (buf, tick, shift, look) => {
      const p = { ...REST, t: (Math.floor(tick / 5) % 24) / 24, blink: tick % 210 < 7 ? 1 : 0, talk: look.talk && (tick >> 3) % 2 ? 0.8 : look.talk ? 0.2 : 0, smile: look.smile ?? 0.5, mad: look.mad || 0, look: look.look || 0, nod: look.nod || 0 };
      const key = `${p.t}${p.blink}${p.talk}${p.smile}${p.mad}${p.look}`; const m = poses[key] || (poses[key] = pic(Math.ceil(118 * k), Math.ceil(126 * k), (c) => marenBig(c, p), { oy: 66 * k, scale: k }));
      buf.blit(m, Math.round(buf.w / 2 - m.w / 2 + shift * 0.2), buf.h - m.h + 2);
    } }];
  } },
  // What he did with the light.
  umber: { look: "tower", wide: 1.3, make(w, h) {
    const f = Math.round(h * 0.7);
    const back = layer(w, h, (s) => BACK.tower(s, w, h, f));
    return [{ s: back, z: 0.5 }, { z: 1, draw: (buf, tick) => {
      const t = (Math.floor(tick / 4) % 24) / 24; const g = 0.5 + Math.sin(tick / 40) * 0.5; const m = draw("umber", { ...REST, t, g, mad: 0.4, type: "fire" }, h / 175);
      buf.blit(m, Math.round(buf.w * 0.5 - m.ox), h - 2 - m.oy);
      const x0 = Math.round(buf.w * 0.5); for (let i = 0; i < 12; i += 1) { const u = ((tick + i * 21) % 90) / 90; const a = i * 2.4; buf.set(Math.round(x0 + Math.cos(a) * (46 - u * 40)), Math.round(h * 0.58 + Math.sin(a) * (34 - u * 30)), i % 2 ? "ember3" : "ember4"); }
    } }];
  } },
  // Everything between you and her.
  road: { look: "field", wide: 1.6, make(w, h) {
    const f = Math.round(h * 0.5);
    const far = layer(w, h, (s) => { sky(s, f + 8, ["purple0", "purple1", "wine1", "wine2", "orange2", "orange3", "gold4"], { stars: 0.02, cloud: 0.44, cloudRamp: "wine", salt: 12 }); disc(s, w * 0.18, h * 0.16, 8, "bone"); hills(s, f + 6, 31, 60, 26, "purple", 0.2); castleFar(s, w * 0.78, f - 8, 0.95); });
    const land = layer(w, h, (s) => { // field, wood, sea, sand, one behind the other
      hills(s, f + 12, 33, 50, 10, "gold", 0.24); hills(s, f + 20, 35, 26, 11, "moss", 0.2, (x, y) => { const n = near(x, y, 5, 81); return step(R.moss, 0.3 - n.dy * 0.4 - n.dx * 0.3, x, y); });
      paintAll(s, (x, y) => { const t = f + 20 + Math.sin(x / 31) * 2; return y > t && y < t + 14 ? step(R.blue, 0.3 + (Math.sin(y * 1.7 + fog(x / 14, y, 82) * 7) > 0.75 ? 0.4 : 0), x, y) : 0; }); hills(s, f + 42, 37, 44, 13, "orange", 0.34, (x, y, d) => step(R.gold, 0.3 + (d < 1.5 ? 0.2 : 0) + Math.sin((y + fog(x / 18, y / 9, 83) * 14) / 2) * 0.06, x, y));
    });
    const hill = layer(w, h, (s) => { hills(s, h + 16, 39, 80, 34, "leaf", 0.26, (x, y, d) => step(R.leaf, 0.26 + (d < 2 ? 0.26 : 0) + (fog(x / 5, y / 4, 84) - 0.5) * 0.4, x, y)); });
    const frames = {};
    return [{ s: far, z: 0.1 }, { s: land, z: 0.35 }, { s: hill, z: 0.9 }, { z: 1, draw: (buf, tick, shift, look) => { const t = Math.floor(tick / 6) % 24; const k = h / 140; const m = frames[`${YOU.her}${t}`] || (frames[`${YOU.her}${t}`] = pic(Math.ceil(80 * k), Math.ceil(96 * k), (c) => hero(c, { ...REST, t: t / 24 }, "u"), { oy: 92 * k, scale: k * 1.05 })); buf.blit(m, Math.round(buf.w * (look.at || 0.3) - m.w / 2), h - m.h + 6); } }];
  } },
  // The front door, and weather to go with it.
  castle: { look: "tower", wide: 1.4, make(w, h) {
    const f = Math.round(h * 0.8);
    const far = layer(w, h, (s) => { sky(s, h, ["purple0", "purple1", "purple1", "purple2", "pink1", "pink2"], { cloud: 0.46, cloudRamp: "wine", salt: 15 }); disc(s, w * 0.3, h * 0.3, 16, "bone"); });
    const keep = layer(w, h, (s) => {
      const x0 = Math.round(w * 0.55); const stone = (x, y, ww, hh) => { for (let j = 0; j < hh; j += 1) for (let i = 0; i < ww; i += 1) { const r = Math.floor((y + j) / 5); const bx = x + i + (r % 2) * 5; s.set(x + i, y + j, (y + j) % 5 === 0 || bx % 10 === 0 ? "wall0" : step(R.wall, 0.44 - (i / ww) * 0.3 + (grain(Math.floor(bx / 10), r, 91) - 0.5) * 0.2, x + i, y + j)); } for (let i = 0; i < ww - 2; i += 7) { s.rect(x + i, y - 4, 4, 4, i < ww / 2 ? "wall2" : "wall1"); s.rect(x + i, y - 4, 4, 1, "wall3"); } };
      const roof = (x, y, ww, hh) => { for (let j = 0; j < hh; j += 1) { const half = (ww / 2) * (j / hh); for (let i = -half; i <= half; i += 1) s.set(Math.round(x + i), y + j, step(R.soft, 0.42 - (i / (half + 1)) * 0.22 - (j % 4 === 3 ? 0.16 : 0), Math.round(x + i), y + j)); } };
      const slot = (x, y) => { s.rect(x, y, 3, 6, "ember3"); s.rect(x + 1, y, 1, 6, "ember2"); };
      stone(x0 - 76, f - 34, 152, 50); stone(x0 - 70, f - 62, 24, 60); roof(x0 - 58, f - 90, 32, 26); slot(x0 - 60, f - 48); stone(x0 + 46, f - 70, 26, 70); roof(x0 + 59, f - 100, 34, 28); slot(x0 + 57, f - 54);
      stone(x0 - 15, 26, 30, f - 24); stone(x0 - 19, 22, 38, 9); s.rect(x0 - 12, 8, 24, 13, "ink"); for (const i of [-12, -4, 3, 11]) s.rect(x0 + i, 8, 1, 13, "trim2"); roof(x0, -12, 36, 20); slot(x0 - 1, 44); slot(x0 - 1, 66);
      for (let y = f - 22; y < f + 16; y += 1) for (let x = -13; x <= 13; x += 1) if (Math.hypot(x / 13, y < f - 8 ? (y - f + 8) / 14 : 0) < 1) s.set(x0 + x, y, x % 4 === 0 || y % 7 === 0 ? "steel1" : "ink");
      paintAll(s, (x, y) => { const t = f + 12 + Math.sin(x / 26) * 3; return y < t ? 0 : step(R.moss, 0.2 + (fog(x / 6, y / 4, 92) - 0.5) * 0.4 + (Math.abs(x - x0 + (y - t) * 1.2) < 6 + (y - t) * 0.7 ? 0.24 : 0), x, y); });
    });
    const frames = {};
    return [{ s: far, z: 0.1 }, { s: keep, z: 0.7 }, { z: 1, draw: (buf, tick) => {
      if (tick % 230 > 222 || (tick % 230 > 212 && tick % 230 < 216)) for (let i = 0; i < buf.px.length; i += 1) { const y = Math.floor(i / buf.w); if (y < f && LIFT[buf.px[i]] && bayer(i % buf.w, y) < 11) buf.px[i] = LIFT[buf.px[i]]; }
      const t = Math.floor(tick / 6) % 24; const k = h / 190; const m = frames[`${YOU.her}${t}`] || (frames[`${YOU.her}${t}`] = pic(Math.ceil(80 * k), Math.ceil(96 * k), (c) => hero(c, { ...REST, t: t / 24 }, "u"), { oy: 92 * k, scale: k })); buf.blit(m, Math.round(buf.w * 0.3 - m.w / 2), h - m.h + 2);
      for (let i = 0; i < 46; i += 1) { const y = (tick * 5 + i * 37) % (h + 12); const x = (i * 41 - Math.floor(y / 3) + 400) % buf.w; buf.set(x, y, "steel2"); buf.set(x, y + 1, "steel1"); buf.set(x - 1, y + 2, "steel1"); }
    } }];
  } },
  // The top of three hundred stairs.
  roof: { look: "tower", wide: 1.35, make(w, h) {
    const f = Math.round(h * 0.72);
    const far = layer(w, h, (s) => { sky(s, f + 4, ["shade0", "shade1", "shade1", "purple1", "purple2"], { stars: 0.045, cloud: 0.32, cloudRamp: "purple", salt: 18 }); disc(s, w * 0.24, h * 0.2, 14, "bone"); hills(s, f + 2, 41, 70, 22, "shade", 0.2); });
    const top = layer(w, h, (s) => { paintAll(s, (x, y) => (y < f ? (y > f - 11 && x % 22 < 13 ? step(R.wall, y === f - 10 ? 0.86 : 0.44, x, y) : y > f - 5 ? step(R.wall, 0.4, x, y) : 0) : 0)); ground(s, f, (x, y, u, z, d) => ((Math.floor(z * 1.7) + Math.floor(u * 1.1 + 40)) % 2 ? step(R.floor, 0.34 + d * 0.1, x, y) : step(R.floor, 0.5 + d * 0.1, x, y))); });
    const big = {};
    const lampBig = (lit, n) => big[`${lit}${n}`] || (big[`${lit}${n}`] = pic(Math.round(h * 0.52), Math.round(h * 0.9), (c) => bigLamp(c, lit, n), { oy: h * 0.88, scale: h / 158 }));
    const cache = {};
    return [{ s: far, z: 0.12 }, { s: top, z: 0.6 }, { z: 1, draw: (buf, tick, shift, look) => {
      const l = lampBig(!!look.lit, look.lit ? flicker(tick) : 0); buf.blit(l, Math.round(buf.w * 0.5 - l.w / 2), f + 12 - l.h);
      const t = Math.floor(tick / 6) % 24; const k = h / 150; const who = (id, x) => { const m = cache[`${id}${YOU.her}${t}`] || (cache[`${id}${YOU.her}${t}`] = pic(Math.ceil(90 * k), Math.ceil(100 * k), (c) => (id === "hero" ? hero(c, { ...REST, t: t / 24 }, "l") : maren(c, { ...REST, t: t / 24, smile: 1 }, "l")), { oy: 96 * k, scale: k })); buf.blit(m, Math.round(buf.w * x - m.w / 2), h - 6 - m.h, id === "maren"); };
      who("maren", 0.24); who("hero", 0.78);
      if (look.lit) for (let i = 0; i < 24; i += 1) { const a = (i / 24) * Math.PI * 2 + tick / 260; const r = h * 0.26 + ((i * 13 + (tick >> 2)) % 40); buf.set(Math.round(buf.w * 0.5 + Math.cos(a) * r), Math.round(h * 0.34 + Math.sin(a) * r * 0.7), "ember4"); }
    } }];
  } },
  // One fire, and then the next one.
  beacons: { look: "tower", wide: 1.5, make(w, h) {
    const far = layer(w, h, (s) => { sky(s, h, ["shade0", "shade1", "purple0", "purple1", "wine2", "orange2"], { stars: 0.03, cloud: 0.3, cloudRamp: "wine", salt: 22 }); });
    const L = [0.42, 0.56, 0.72, 0.9].map((c, i) => layer(w, h, (s) => hills(s, h * c + 14, 51 + i, 50 + i * 12, 26, i < 2 ? "purple" : "moss", 0.3 - i * 0.05)));
    const spots = [[0.86, 0.36, 0], [0.62, 0.42, 1], [0.36, 0.5, 2], [0.76, 0.6, 3], [0.18, 0.66, 4], [0.54, 0.76, 5]];
    return [{ s: far, z: 0.1 }, ...L.map((s, i) => ({ s, z: 0.25 + i * 0.22 })), { z: 1, draw: (buf, tick, shift, look) => { const since = tick - (look.since || 0); for (const [x, y, n] of spots) { if (since < 50 + n * 46) continue; const X = Math.round(buf.w * x); const Y = Math.round(h * (0.36 + (y - 0.36) * 0.94)); const r = 7 + n * 1.6; for (let j = -r * 2; j < r * 2; j += 1) for (let i = -r * 2; i < r * 2; i += 1) { const d = Math.hypot(i, j) / (r * 2); if (bayer(X + i + 64, Y + j + 64) < (1 - d) * 9 && LIFT[buf.get(X + Math.round(i), Y + Math.round(j))]) buf.set(X + Math.round(i), Y + Math.round(j), LIFT[buf.get(X + Math.round(i), Y + Math.round(j))]); } const g = 2 + n * 0.5; for (let j = 0; j < g * 2.6; j += 1) { const half = g * (1 - j / (g * 2.6)); buf.rect(Math.round(X - half + Math.sin(tick / 5 + j) * 0.7), Math.round(Y - j), Math.max(1, Math.round(half * 2)), 1, j < g ? "ember4" : j < g * 2 ? "ember3" : "ember2"); } } } }];
  } },
  // The way home, early.
  dawn: { look: "kingdom", wide: 1.5, make(w, h) {
    const f = Math.round(h * 0.58);
    const far = layer(w, h, (s) => { sky(s, f + 10, ["blue1", "purple2", "pink2", "orange3", "gold3", "gold4"], { cloud: 0.44, cloudRamp: "pink", salt: 25 }); disc(s, w * 0.36, f - 4, 15, "gold"); hills(s, f + 6, 61, 60, 22, "purple", 0.36); castleFar(s, w * 0.84, f - 8, 0.8, false); });
    const mid = layer(w, h, (s) => { hills(s, f + 20, 63, 44, 18, "moss", 0.46); });
    const nearby = layer(w, h, (s) => { hills(s, h - 8, 65, 60, 14, "leaf", 0.4, (x, y, d) => step(R.leaf, 0.42 + (d < 2 ? 0.2 : 0) + (fog(x / 6, y / 4, 95) - 0.5) * 0.36 + (d > 9 && d < 18 ? 0.02 : 0), x, y)); const t = prop("kingdom", "o", 3, 4); s.blit(t, Math.round(w * 0.12), h - 26 - t.h); });
    const cache = {};
    return [{ s: far, z: 0.1 }, { s: mid, z: 0.45 }, { s: nearby, z: 0.9 }, { z: 1, draw: (buf, tick, shift, look) => { const k = h / 175; const t = Math.floor(tick / 4) % 24; const st = Math.sin((t / 24) * Math.PI * 2); const who = (id, x, dy = 0) => { const m = cache[`${id}${YOU.her}${t}`] || (cache[`${id}${YOU.her}${t}`] = id === "hero" ? pic(Math.ceil(90 * k), Math.ceil(100 * k), (c) => hero(c, { ...REST, t: t / 24, step: st }, "l"), { oy: 96 * k, scale: k }) : id === "maren" ? pic(Math.ceil(90 * k), Math.ceil(100 * k), (c) => maren(c, { ...REST, t: t / 24, step: -st }, "l"), { oy: 96 * k, scale: k }) : drawSmall(id, "l", { t: t / 24, step: st }, k)); buf.blit(m, Math.round(buf.w * x - m.w / 2), h - 6 - m.h + dy); }; who("maren", 0.42); who("hero", 0.6); if (look.guards) { who("guardhome", 0.8, 4); who("guardhome", 0.94, -3); } } }];
  } },
  // Not this time.
  ditch: { look: "field", wide: 1.25, make(w, h) {
    const f = Math.round(h * 0.56);
    const far = layer(w, h, (s) => { sky(s, h, ["shade0", "shade1", "purple0", "purple1", "purple1"], { stars: 0.03, cloud: 0.4, cloudRamp: "shade", salt: 28 }); disc(s, w * 0.75, h * 0.2, 10, "bone", { bite: 6 }); hills(s, f + 8, 71, 60, 24, "shade", 0.16); castleFar(s, w * 0.36, f - 6, 1); });
    const nearby = layer(w, h, (s) => { paintAll(s, (x, y) => { const t = f + 16 + ((x - w / 2) / w) ** 2 * -50 + (fog(x / 9, 1, 97) - 0.5) * 8; return y < t ? 0 : step(R.wall, 0.16 + (y - t < 2 ? 0.26 : 0) + (fog(x / 6, y / 4, 98) - 0.5) * 0.4, x, y); }); });
    const flat2 = {}; const down = () => flat2[YOU.her] || (flat2[YOU.her] = pic(110, 60, (c) => { c.push({ rot: -1.5, x: 26, y: -4 }); hero(c, { ...REST, blink: 1, empty: true }, "l"); c.pop(); }, { scale: 0.86 }));
    const dead = piece(1.6, 2, (c) => { c.push({ rot: 0.9 }); c.shape([[-12, -6], [12, -6], [14, -34], [-14, -34]], "shade", { ...flat, puff: 0.6 }); c.limb([[-14, -34, 3], [14, -34, 3]], "gold"); c.limb([[-12, -5, 3], [12, -5, 3]], "gold"); c.limb([[-8, -36, 2], [0, -46, 2], [8, -36, 2]], "gold", { bend: true }); c.pop(); });
    return [{ s: far, z: 0.12 }, { s: nearby, z: 0.7 }, { z: 1, draw: (buf, tick) => { buf.blit(down(), Math.round(buf.w * 0.46 - 55), h - 74); buf.blit(dead, Math.round(buf.w * 0.72), h - 48); const t = (tick % 150) / 150; for (let i = 0; i < 12; i += 1) { const u = t - i * 0.03; if (u > 0) buf.set(Math.round(buf.w * 0.76 + Math.sin(u * 9) * 3), Math.round(h - 46 - u * 46), "steel2"); } } }];
  } },
};

function bigLamp(c, lit, n) {
  c.shape([[-44, 0], [-36, -12], [36, -12], [44, 0]], "stone", { ...flat, puff: 0.5 }); c.shape([[-28, -12], [-12, -34], [12, -34], [28, -12]], "gold", { puff: 0.5 }); c.ball(0, -38, 18, 7, "gold");
  c.shape([[-28, -44], [28, -44], [36, -108], [-36, -108]], lit ? "ember" : "shade", { ...flat, puff: 0.5, lift: lit ? 0.62 : 0.28 });
  if (lit) { const w = [0, 5, -4, 2][n]; c.shape([[-16, -48], [-18, -70], [-6 + w, -84], [w, -103], [8 + w, -84], [18, -70], [15, -48]], "ember", { line: false, lift: 1, lit: -1 }); } else { c.limb([[0, -46, 2.4], [3, -60, 1.8]], "shade", { bend: true }); c.mark(-25, -96, -14, -64, "ice3"); c.mark(-21, -100, -12, -76, "ice4"); }
  for (const x of [-32, -11, 11, 32]) c.limb([[x * 0.86, -44, 2.2], [x * 1.1, -108, 2.2]], "gold"); for (const x of [-22, 0, 22]) c.ball(x * 1.05, -76, 2.4, 2.4, "gold");
  c.shape([[-44, -107], [-18, -132], [0, -137], [18, -132], [44, -107]], "gold", { puff: 0.5 }); c.ball(0, -143, 7, 8, "gold"); c.limb([[-31, -44, 3.4], [31, -44, 3.4]], "gold");
}

const kept = new Map();
// The layers of a scene at this size. They're big, so only two are kept.
export function scene(id, w, h) {
  const key = `${id}|${w}|${h}`;
  if (!kept.has(key)) {
    if (kept.size > 1) kept.delete(kept.keys().next().value);
    const d = SCENES[id];
    kept.set(key, { look: d.look, wide: d.wide, layers: d.make(Math.round(w * d.wide), h) });
  }
  return kept.get(key);
}

// pan: 0 to 1, from one end of it to the other.
export function drawScene(buf, id, tick, pan, look = {}) {
  const sc = scene(id, buf.w, buf.h);
  const room = Math.round(buf.w * sc.wide) - buf.w;
  for (const l of sc.layers) {
    const shift = Math.round((pan - 0.5) * room * (l.z ?? 1));
    if (l.s) buf.blit(l.s, Math.round(-room / 2 - shift), 0);
    if (l.draw) l.draw(buf, tick, -shift, look);
  }
  void stars;
  return sc.look;
}
