/*
  Lamplight Keep: what a hit looks like.

  One burst for each type, drawn fresh every frame from how far through
  it is, and one enormous one for each boss. t runs from 0 to 1.
*/

import { IDX, bayer, grain } from "./pixels.js?v=k3";
import { puff } from "./dots.js?v=k3";

// Brightest first.
export const HUES = {
  plain: ["bone4", "bone3", "gold3", "gold2"], fire: ["ember4", "ember3", "ember2", "ember1"], frost: ["ice4", "ice3", "ice2", "ice1"], storm: ["gold4", "gold3", "purple3", "purple2"],
  steel: ["steel4", "steel3", "steel2", "steel1"], root: ["leaf4", "leaf3", "leaf2", "leaf1"], stone: ["stone4", "stone3", "stone2", "stone1"], light: ["glow4", "gold4", "gold3", "glow3"], shadow: ["purple4", "purple3", "purple2", "purple1"],
};
for (const [now, was] of [["crush", "stone"], ["pierce", "steel"], ["ice", "frost"], ["lightning", "light"], ["dark", "shadow"], ["growth", "root"]]) HUES[now] = HUES[was];
const r = (n, k) => grain(n, k, 171);
const TAU = Math.PI * 2;

// A line that's fat in the middle and comes to a point.
function slash(buf, x0, y0, x1, y1, fat, keys, a = 0, b = 1) {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
  for (let i = Math.floor(n * a); i <= n * b; i += 1) {
    const u = i / n;
    const z = Math.max(1, Math.round(Math.sin(u * Math.PI) * fat));
    const x = Math.round(x0 + (x1 - x0) * u);
    const y = Math.round(y0 + (y1 - y0) * u);
    buf.rect(x - (z >> 1) - 1, y - (z >> 1), z + 2, z, keys[2]);
    buf.rect(x - (z >> 1), y - (z >> 1), z, z, keys[1]);
    if (z > 2) buf.rect(x - (z >> 2), y - (z >> 2), z >> 1, z >> 1, keys[0]);
  }
}
const ring = (buf, x, y, rx, k, n = 40, flat = 0.8) => { for (let i = 0; i < n; i += 1) { const a = (i / n) * TAU; buf.set(Math.round(x + Math.cos(a) * rx), Math.round(y + Math.sin(a) * rx * flat), k); } };
const spray = (buf, e, t, keys, n, far, size = 2) => { for (let i = 0; i < n; i += 1) { const a = r(i, e.seed) * TAU; const d = far * (0.4 + r(i, e.seed + 1) * 0.6) * (1 - (1 - t) ** 3); const z = t < 0.5 ? size : 1; buf.rect(Math.round(e.x + Math.cos(a) * d), Math.round(e.y + Math.sin(a) * d * 0.8 + t * t * 14), z, z, keys[Math.min(3, Math.floor(t * 4))]); } };
function bolt(buf, x0, y0, x1, y1, keys, seed, fat = 3) {
  let [x, y] = [x0, y0];
  const n = 8;
  for (let i = 1; i <= n; i += 1) {
    const u = i / n;
    const nx = i === n ? x1 : x0 + (x1 - x0) * u + (r(i, seed) - 0.5) * 26;
    const ny = y0 + (y1 - y0) * u;
    buf.line(Math.round(x), Math.round(y), Math.round(nx), Math.round(ny), keys[2], fat + 2);
    buf.line(Math.round(x), Math.round(y), Math.round(nx), Math.round(ny), keys[1], fat);
    buf.line(Math.round(x), Math.round(y), Math.round(nx), Math.round(ny), keys[0], 1);
    [x, y] = [nx, ny];
  }
}

const BOOM = {
  plain(buf, e, t, k, K) { if (t < 0.5) for (let i = 0; i < 8; i += 1) { const a = (i / 8) * TAU + 0.3; const d = 6 * k + t * 34 * k; slash(buf, e.x + Math.cos(a) * d * 0.4, e.y + Math.sin(a) * d * 0.4, e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, 3, K); } spray(buf, e, t, K, 12, 30 * k); },
  fire(buf, e, t, k, K) {
    // Tongues of it, thin at the top, hottest at the foot.
    for (let i = 0; i < 9; i += 1) {
      const u = t * 1.35 - r(i, e.seed) * 0.35;
      if (u <= 0 || u >= 1) continue;
      const x0 = e.x + (i - 4) * 7.5 * k;
      const tall = Math.sin(u * Math.PI) * (62 - Math.abs(i - 4) * 9 + r(i, e.seed + 2) * 16) * k;
      const lift = Math.max(0, u - 0.45) * 60 * k;
      for (let j = 0; j < tall; j += 1) {
        const v = j / tall;
        const half = 7.5 * k * Math.sin(Math.min(1, v * 1.25 + 0.2) * Math.PI) ** 0.7 * (1 - v * 0.55);
        const x = x0 + Math.sin(v * 5 + t * 16 + i * 1.3) * 5 * v * k;
        const y = Math.round(e.y + 30 * k - j - lift);
        for (let q = -half; q <= half; q += 1) { const d = Math.abs(q) / (half + 0.1); const X = Math.round(x + q); const z = d * 1.5 + v * 1.7 + u * 0.9 + bayer(X, y) / 20; if (z < 3.7) buf.set(X, y, K[z < 0.9 ? 0 : z < 1.7 ? 1 : z < 2.6 ? 2 : 3]); }
      }
    }
    spray(buf, e, t, K, 16, 42 * k);
  },
  frost(buf, e, t, k, K) {
    const up = Math.min(1, t * 4); const gone = Math.max(0, t - 0.6) * 2.5;
    for (let i = -3; i <= 3; i += 1) { const tall = (34 - Math.abs(i) * 6 + r(i + 5, e.seed) * 12) * k * up; const x = e.x + i * 9 * k; const base = e.y + 30 * k; const lean = i * 0.24; for (let j = 0; j < tall; j += 1) { const half = 5 * k * (1 - j / tall); if (bayer(Math.round(x), j) < gone * 16) continue; const px = Math.round(x + j * lean); const y = Math.round(base - j); buf.rect(Math.round(px - half), y, Math.max(1, Math.round(half)), 1, K[1]); buf.rect(px, y, Math.max(1, Math.round(half)), 1, K[2]); if (j > tall - 5) buf.set(px, y, K[0]); } }
    spray(buf, e, t, K, 12, 40 * k);
  },
  storm(buf, e, t, k, K) { if (t < 0.55 && Math.floor(t * 18) % 3 !== 2) { bolt(buf, e.x + (r(1, e.seed + Math.floor(t * 9)) - 0.5) * 60, -4, e.x, e.y + 16 * k, K, e.seed + Math.floor(t * 9), Math.round(3 * k)); if (e.big) bolt(buf, e.x + 40, -4, e.x + 10, e.y + 10, K, e.seed + 7 + Math.floor(t * 9), 2); } ring(buf, e.x, e.y + 14 * k, t * 46 * k, K[1], 44, 0.35); spray(buf, e, t, K, 14, 44 * k); },
  steel(buf, e, t, k, K) { const d = 34 * k; const a = Math.max(0, t * 3 - 1); slash(buf, e.x - d, e.y - d * 0.8, e.x + d, e.y + d * 0.7, 6 * k, K, Math.min(1, a), Math.min(1, t * 5)); if (e.big || e.twice) slash(buf, e.x + d, e.y - d * 0.8, e.x - d, e.y + d * 0.7, 6 * k, K, Math.min(1, Math.max(0, t * 3 - 1.3)), Math.min(1, Math.max(0, t * 5 - 0.9))); spray(buf, e, t, K, 10, 40 * k, 1); },
  root(buf, e, t, k, K) { const up = Math.min(1, t * 2.6); const back = Math.max(0, t * 2.6 - 1.7); for (let i = 0; i < 5; i += 1) { const x0 = e.x + (i - 2) * 13 * k; const tall = (44 + r(i, e.seed) * 22) * k; for (let j = tall * back; j < tall * up; j += 1) { const u = j / tall; const x = Math.round(x0 + Math.sin(u * 4 + i * 1.7) * 9 * k - (x0 - e.x) * u * 0.8); const y = Math.round(e.y + 32 * k - j); const z = Math.max(1, Math.round((1 - u) * 5 * k)); buf.rect(x - 1, y, z + 2, 1, "leaf0"); buf.rect(x, y, z, 1, K[2]); buf.set(x, y, K[1]); if (Math.floor(j) % 9 === 0) { buf.rect(x + z, y - 1, 3, 1, K[0]); buf.rect(x - 3, y, 3, 1, K[1]); } } } spray(buf, e, t, K, 8, 34 * k); },
  stone(buf, e, t, k, K) { for (let i = 0; i < 4; i += 1) { const u = Math.min(1, Math.max(0, t * 3.4 - i * 0.16)); const x = e.x + (r(i, e.seed) - 0.5) * 44 * k; const land = e.y + (r(i, e.seed + 3) - 0.2) * 18 * k; const y = u < 1 ? land - (1 - u * u) * 110 : land - Math.sin(Math.min(1, (t - 0.4) * 2) * Math.PI) * 7; const z = Math.round((7 + r(i, e.seed + 1) * 6) * k); if (t > 0.75 && bayer(i, Math.floor(t * 40)) < 9) continue; buf.oval(Math.round(x), Math.round(y), z, z * 0.8, "stone0"); buf.oval(Math.round(x), Math.round(y), z - 1, z * 0.8 - 1, K[3]); buf.oval(Math.round(x - z * 0.2), Math.round(y - z * 0.2), z * 0.6, z * 0.5, K[2]); buf.oval(Math.round(x - z * 0.35), Math.round(y - z * 0.35), z * 0.26, z * 0.2, K[0]); } if (t > 0.28) spray(buf, { ...e, y: e.y + 12 * k }, (t - 0.28) / 0.72, K, 18, 48 * k); },
  light(buf, e, t, k, K) { const wide = Math.sin(Math.min(1, t * 1.3) * Math.PI) * 20 * k; for (let y = 0; y < e.y + 28 * k; y += 1) for (let x = -wide; x <= wide; x += 1) { const d = Math.abs(x) / (wide + 0.1); const X = Math.round(e.x + x); if (bayer(X, y) < (1.15 - d) * 15) buf.set(X, y, d < 0.35 ? K[0] : d < 0.7 ? K[1] : K[2]); } for (let i = 0; i < 8; i += 1) { const a = (i / 8) * TAU + t; const d = 18 * k + t * 26 * k; slash(buf, e.x + Math.cos(a) * d * 0.6, e.y + Math.sin(a) * d * 0.6, e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, 2, K); } },
  shadow(buf, e, t, k, K) { for (let i = -1; i <= 1; i += 1) { const a = Math.min(1, Math.max(0, t * 4 - (i + 1) * 0.3)); const b = Math.min(1, Math.max(0, t * 3 - 1.4)); if (b >= 1) continue; const x = e.x + i * 13 * k; const d = 32 * k; for (const [z, keys] of [[9 * k, ["ink", "ink", "purple2"]], [3 * k, ["ink", K[2], "ink"]]]) slash(buf, x + d * 0.5, e.y - d, x - d * 0.5, e.y + d, z, keys, b, a); } for (let i = 0; i < 16; i += 1) { const u = (t + r(i, e.seed)) % 1; const a = r(i, e.seed + 1) * TAU + u * 2; const d = (1 - u) * 40 * k; buf.rect(Math.round(e.x + Math.cos(a) * d), Math.round(e.y + Math.sin(a) * d * 0.8), 2, 2, i % 2 ? "ink" : K[2]); } },
};

for (const [now, was] of [["crush", "stone"], ["pierce", "steel"], ["ice", "frost"], ["lightning", "storm"], ["dark", "shadow"], ["growth", "root"]]) BOOM[now] ||= BOOM[was];

// What hangs about afterwards: smoke off a fire, dust off a stone, cold off
// the ice, spores off anything that grew. Thick at first, and then it's dots,
// and then it's nothing. [colours, how far up, how wide it spreads, from when, where from]
const AFTER = {
  fire: [["shade3", "shade2", "stone2"], 46, 16, 0.3, 4], crush: [["paper2", "paper1", "paper3"], 12, 40, 0.24, 26], ice: [["ice4", "ice3", "ice2"], -4, 46, 0.12, 26],
  growth: [["leaf4", "leaf3", "moss3"], 26, 34, 0.4, 14], lightning: [["purple2", "shade3", "purple1"], 30, 14, 0.35, 6], dark: [["purple1", "ink", "shade1"], 20, 34, 0.1, 6],
};
function after(buf, e, t, k) {
  const a = AFTER[e.type === "stone" ? "crush" : e.type === "frost" ? "ice" : e.type === "root" ? "growth" : e.type === "shadow" ? "dark" : e.type];
  if (!a || t < a[3]) return;
  const u = (t - a[3]) / (1 - a[3]);
  const out = 1 - (1 - u) ** 2;
  for (let i = 0; i < 7; i += 1) { const side = (i - 3) / 3; puff(buf, e.x + side * a[2] * k * (0.35 + out * 0.8) + Math.sin(u * 5 + i * 2) * 3, e.y + a[4] * k - out * a[1] * k * (0.5 + r(i, e.seed + 4) * 0.8), (8 + r(i, e.seed + 5) * 7) * k * (0.6 + out * 0.6), a[0][i % 3], (1 - u) * 0.95); }
}
// The light off it, on the air round it: brightest colour in the middle, and gone at the edge.
function halo(buf, e, t, k, K) {
  const v = Math.sin(Math.min(1, t * 1.9 + 0.12) * Math.PI) * 0.5;
  if (v <= 0.03) return;
  const R = (34 + t * 26) * k;
  puff(buf, e.x, e.y, R * 1.35, K[3], v * 0.8, 0.9);
  puff(buf, e.x, e.y, R, K[2], v, 0.9);
  puff(buf, e.x, e.y, R * 0.55, K[1], v, 0.9);
}

// e: { x, y, type, big, age, for, seed }
export function boom(view, e, tick) {
  const t = e.age / e.for;
  if (t < 0) return;
  const k = e.k * (e.big ? 1.35 : e.small ? 0.7 : 1);
  const K = HUES[e.type] || HUES.plain;
  halo(view.buf, e, t, k, K);
  after(view.buf, e, t, k);
  if (e.big && t < 0.6) ring(view.buf, e.x, e.y, t * 90 * k, K[0], 70, 0.75);
  (BOOM[e.type] || BOOM.plain)(view.buf, e, t, k, K);
  if (t < 0.7) view.light(e.x, e.y, (70 - t * 40) * k, 1.2);
  void tick;
}

/* ---------- the enormous ones ---------- */

const flood = (buf, top, fn) => { for (let y = Math.max(0, Math.floor(top)); y < buf.h; y += 1) for (let x = 0; x < buf.w; x += 1) { const c = fn(x, y, y - top); if (c) buf.px[y * buf.w + x] = typeof c === "string" ? IDX[c] : c; } };
const wash = (buf, k, n) => { for (let i = 0; i < buf.px.length; i += 1) if (bayer(i % buf.w, Math.floor(i / buf.w)) < n) buf.px[i] = IDX[k]; };

export const ULTS = {
  // Rent Day. The notices go up, and then the claw comes down.
  landlord({ buf }, t, tick) {
    const { w, h } = buf;
    for (let i = 0; i < 26; i += 1) { const u = Math.min(1, Math.max(0, t * 2.4 - r(i, 1) * 0.8)); if (u <= 0) continue; const x = Math.round(w * r(i, 2) + (1 - u) * 60); const y = Math.round(h * (0.1 + r(i, 3) * 0.86) - (1 - u) * 120); buf.rect(x - 1, y - 1, 15, 19, "ink"); buf.rect(x, y, 13, 17, "paper3"); buf.rect(x, y + 15, 13, 2, "paper2"); buf.rect(x + 2, y + 2, 9, 3, "red2"); for (let j = 0; j < 3; j += 1) buf.rect(x + 2, y + 7 + j * 2, 9 - j, 1, "paper1"); }
    if (t > 0.5) { const u = Math.min(1, (t - 0.5) * 7); const y0 = -h * (1 - u) * 1.2; for (const d of [-1, 1]) for (let y = 0; y < h * 0.94; y += 1) { const half = Math.sin(Math.min(1, y / (h * 0.9)) * Math.PI) * w * 0.17; const x = w * 0.5 + d * (w * 0.17 - Math.max(0, y / h - 0.3) * w * 0.13); buf.rect(Math.round(x - half / 2 - 2), Math.round(y0 + y), Math.round(half + 4), 1, "ink"); buf.rect(Math.round(x - half / 2), Math.round(y0 + y), Math.round(half), 1, "red1"); buf.rect(Math.round(x - half / 2), Math.round(y0 + y), Math.round(half * 0.6), 1, "red2"); buf.rect(Math.round(x - half / 2), Math.round(y0 + y), Math.round(half * 0.2), 1, "red3"); } }
    if (t > 0.63 && t < 0.72) wash(buf, "bone4", (0.72 - t) * 170);
    void tick;
  },
  // The Whole Wood. It comes up through the floor.
  tangle({ buf }, t, tick) {
    const { w, h } = buf;
    for (let i = 0; i < 13; i += 1) { const u = Math.min(1, Math.max(0, t * 2.6 - r(i, 4) * 0.7)); const back = Math.max(0, t * 5 - 4); const x0 = (i + 0.5) * (w / 13); const tall = h * (0.7 + r(i, 5) * 0.5) * u * (1 - back); for (let j = 0; j < tall; j += 1) { const v = j / (h * 1.1); const x = Math.round(x0 + Math.sin(v * 6 + i * 2 + tick / 14) * 13 * v * 2); const z = Math.max(2, Math.round((1 - j / (tall + 1)) * 13)); const y = h - j; buf.rect(x - (z >> 1) - 1, y, z + 2, 1, "ink"); buf.rect(x - (z >> 1), y, z, 1, "bark1"); buf.rect(x - (z >> 1), y, z >> 1, 1, i % 2 ? "leaf2" : "moss3"); if (j % 13 === i % 13) { buf.line(x + (z >> 1), y, x + (z >> 1) + 5, y - 4, "leaf4"); buf.line(x - (z >> 1), y, x - (z >> 1) - 5, y - 4, "leaf3"); } if (j % 31 === 9) buf.oval(x, y, 4, 3, i % 3 ? "red2" : "pink2"); } }
    if (t > 0.42 && t < 0.52) wash(buf, "leaf4", (0.52 - t) * 150);
  },
  // Thirty Years of Service. One cut, the width of the world.
  captain({ buf }, t, tick) {
    const { w, h } = buf;
    if (t < 0.34) { wash(buf, "ink", t * 40); const x = w * 0.5; for (let y = 0; y < h * 0.8 * Math.min(1, t * 5); y += 1) { buf.rect(Math.round(x - 5), y, 11, 1, "ink"); buf.rect(Math.round(x - 4), y, 9, 1, "steel2"); buf.rect(Math.round(x - 4), y, 4, 1, "steel3"); buf.set(Math.round(x), y, "steel4"); } if ((tick >> 1) % 2) { const g = Math.round(h * t * 2.2); buf.rect(Math.round(x - 14), g, 29, 1, "bone4"); buf.rect(Math.round(x), g - 14, 1, 29, "bone4"); } return; }
    const u = (t - 0.34) / 0.66;
    if (u < 0.1) wash(buf, "bone4", 16 - u * 100);
    const K = ["bone4", "steel4", "steel2"];
    slash(buf, -20, h * 0.12, w + 20, h * 0.92, 26 * (1 - u), K, 0, Math.min(1, u * 9));
    for (let i = 0; i < 6; i += 1) slash(buf, -10, h * (0.1 + i * 0.05), w + 10, h * (0.84 + i * 0.06 - 0.1), 3 * (1 - u), K, u * 0.8, 1);
    if (u > 0.12) { const gap = Math.round(Math.sin(Math.min(1, u * 1.4) * Math.PI) * 8); if (gap) { const old = buf.px.slice(); for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const low = y > h * 0.12 + (x / w) * h * 0.8; const sx = x + (low ? -gap : gap); buf.px[y * w + x] = sx >= 0 && sx < w ? old[y * w + sx] : IDX.ink; } } }
  },
  // High Tide.
  undertow({ buf }, t, tick) {
    const { w, h } = buf;
    const up = t < 0.75 ? Math.min(1, t * 1.9) : 1 - (t - 0.75) * 4;
    flood(buf, h - up * h * 1.12, (x, y, d) => { const e = d - Math.sin(x / 17 + tick / 7) * 6 - Math.sin(x / 7 - tick / 5) * 2; if (e < 0) return 0; if (e < 3) return "bone4"; if (e < 6) return "ice3"; const v = Math.sin(y / 5 + Math.sin(x / 13 + tick / 11) * 3) + bayer(x, y) / 16; return v > 1.35 ? "blue3" : v > 0.5 ? (bayer(x, y) < 10 ? "blue1" : 0) : bayer(x, y) < 12 ? "blue0" : 0; });
    if (up > 0.6) for (let i = 0; i < 5; i += 1) { const x = Math.round(w * r(i, 8)); const y = Math.round(h * (0.2 + r(i, 9) * 0.6)); buf.rect(x, y, 5, 2, "glow3"); buf.rect(x + 9, y, 5, 2, "glow3"); }
    for (let i = 0; i < 20; i += 1) { const y = h - ((tick * 2 + i * 23) % h); if (y > h - up * h) buf.oval(Math.round(w * r(i, 6) + Math.sin(y / 9) * 3), y, 1 + (i % 3), 1 + (i % 3), "ice3"); }
  },
  // Lights Out.
  umber(view, t, tick, m) {
    const { buf } = view;
    const f = m.foes.find((o) => o.id === "umber") || { x: buf.w / 2, mid: buf.h * 0.4 };
    if (t < 0.45) { const R = (1 - t / 0.45) * buf.w * 0.8 + 5; for (let y = 0; y < buf.h; y += 1) for (let x = 0; x < buf.w; x += 1) { const d = Math.hypot(x - f.x, y - f.mid); if ((d - R) * 1.4 > bayer(x, y)) buf.px[y * buf.w + x] = IDX.ink; } for (const d of [-6, 6]) buf.rect(Math.round(f.x + d - 2), Math.round(f.mid - 32), 4, 2, "ember4"); return; }
    if (t < 0.56) { buf.px.fill(IDX.ink); if ((tick >> 1) % 3) for (const d of [-7, 7]) buf.rect(Math.round(f.x + d - 2), Math.round(f.mid - 32), 5, 2, "ember4"); return; }
    const u = (t - 0.56) / 0.44;
    view.lum.fill(2);
    for (let y = 0; y < buf.h; y += 1) for (let x = 0; x < buf.w; x += 1) { const d = Math.hypot(x - f.x, y - f.mid) / buf.w; const a = Math.atan2(y - f.mid, x - f.x) * 7; const n = Math.floor(a); const w = grain(n, 3, 9) + (grain(n + 1, 3, 9) - grain(n, 3, 9)) * (a - n); const b = bayer(x, y) / 16; const v = u * 2.6 - d * (0.8 + w * 0.7) + Math.sin(d * 34 - tick / 1.7 + w * 9) * 0.05; const z = v > 0 ? 1.5 - u * 1.3 - Math.max(0, v - 1) : 0; if (z > b) { const c = v * 3.1 + b * 0.9 - 0.4; buf.px[y * buf.w + x] = IDX[c < 0.4 ? "ember0" : c < 0.9 ? "ember1" : c < 1.7 ? "ember2" : c < 2.8 ? "ember3" : "ember4"]; } }
  },
  // Sits Down. The sky goes green, and then it lands.
  pondman({ buf }, t, tick) {
    const { w, h } = buf;
    const down = t < 0.46 ? (t / 0.46) ** 3 : t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
    const y0 = -30 + down * h * 1.06 + (t > 0.46 && t < 0.6 ? Math.sin(t * 90) * 2 : 0);
    // the shadow it throws, before it gets here
    if (t < 0.46) for (let y = Math.floor(h * 0.6); y < h; y += 1) for (let x = 0; x < w; x += 1) { const d = Math.hypot((x - w / 2) / (w * (0.2 + down * 0.6)), (y - h * 0.86) / (h * (0.05 + down * 0.2))); if ((1 - d) * (0.5 + down) * 16 > bayer(x, y)) buf.px[y * w + x] = IDX.shade0; }
    for (let x = 0; x < w; x += 1) {
      const u = (x / w - 0.5) * 2;
      const hang = y0 - u * u * h * 0.3 + Math.sin(x / 9) * 3 + Math.sin(x / 3.3 + 2) * 2;
      const drip = r(Math.floor(x / 5), 3) * 26 * (0.5 + 0.5 * Math.sin(x / 1.6));
      for (let y = 0; y < Math.min(h, hang + drip); y += 1) { const d = hang + drip - y; const v = y / h + (bayer(x, y) - 7.5) / 34 + Math.sin(x / 7 + y / 11) * 0.07; buf.px[y * w + x] = IDX[d < 1.5 ? "ink" : d < 5 ? "leaf1" : v > 0.72 ? "moss1" : v > 0.45 ? "leaf2" : v > 0.2 ? "leaf3" : "moss3"]; }
    }
    if (t > 0.46) { const u = (t - 0.46) / 0.54; for (let i = 0; i < 14; i += 1) { const side = i % 2 ? 1 : -1; puff(buf, w / 2 + side * (r(i, 1) * w * 0.3 + u * w * 0.5), h - 8 - r(i, 2) * 16 - u * 26, 12 + r(i, 4) * 12 + u * 8, ["paper2", "paper1", "paper3"][i % 3], (1 - u) * 1.1); } }
    void tick;
  },
  // The Last Chapter. The page turns, and you're on it.
  bookwyrm({ buf }, t, tick) {
    const { w, h } = buf;
    for (let i = 0; i < 40; i += 1) { const u = (t * 2.2 + r(i, 1)) % 1; const x = Math.round(w * (1.1 - u * 1.3) + Math.sin(u * 9 + i) * 10); const y = Math.round(h * r(i, 2) + Math.sin(u * 7 + i * 2) * 16); const z = 5 + (i % 4) * 2; if (t > 0.72) continue; buf.rect(x - 1, y - 1, z + 2, z + 4, "ink"); buf.rect(x, y, z, z + 2, i % 3 ? "paper4" : "paper3"); for (let k = 2; k < z; k += 2) buf.rect(x + 1, y + k, z - 2 - (k % 3), 1, "paper1"); }
    if (t < 0.3) return;
    const u = Math.min(1, (t - 0.3) / 0.3);
    const edge = w * (1.15 - u * 1.3);
    const out = Math.max(0, (t - 0.8) * 5);
    for (let y = 0; y < h; y += 1) {
      const lean = edge + Math.sin((y / h) * Math.PI) * 16 * (1 - u) - (y / h) * 18 * (1 - u);
      for (let x = Math.max(0, Math.floor(lean)); x < w; x += 1) {
        if (bayer(x, y) < out * 16) continue;
        const d = x - lean;
        const row = y % 11; const line = Math.floor(y / 11);
        const words = row > 3 && row < 7 && x > 12 && x < w - 12 - r(line, 7) * w * 0.4 && grain(Math.floor(x / 2), line, 21) > 0.3 && grain(Math.floor(x / 9), line, 22) > 0.16;
        // the ink comes in as it's written, left to right, line by line
        const wrote = (t - 0.56) * 5 * h > y;
        buf.px[y * w + x] = IDX[u < 1 && d < 2 ? "ink" : u < 1 && d < 16 && bayer(x, y) > d ? "paper1" : words && wrote ? "ink" : bayer(x, y) < 2 + (y / h) * 4 ? "paper3" : "paper4"];
      }
    }
    void tick;
  },
  // And That Was You. He reads the light out of the picture, and then you.
  gloam(view, t, tick, m) {
    const { buf } = view; const { w, h } = buf;
    const f = m.foes.find((o) => o.id === "gloam") || { x: w * 0.7, mid: h * 0.4 };
    const lines = 1 - Math.max(0, t - 0.78) / 0.22;
    for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
      const d = Math.hypot(x - f.x, (y - f.mid) * 1.1); const a = Math.atan2(y - f.mid, x - f.x);
      // rings of dark, closing on him
      const v = Math.sin(d / 9 + t * 34 + Math.sin(a * 5) * 0.5) * 0.5 + 0.5;
      const all = Math.min(1, t * 2.4) * lines;
      const z = (v * 0.75 + (d / w) * 0.9 - 0.18) * all;
      if (z > (bayer(x, y) + 0.5) / 16) buf.px[y * w + x] = IDX[v > 0.8 ? "purple0" : "shade0"]; else if (all > 0.5 && z > (bayer(x, y) + 0.5) / 16 - 0.13) buf.px[y * w + x] = IDX.purple2;
    }
    for (let i = 0; i < 46; i += 1) { const u = (t * 2.4 + r(i, 1)) % 1; const a = r(i, 2) * TAU + u * 3.4; const d = (1 - u) * w * 0.8; const x = Math.round(f.x + Math.cos(a) * d); const y = Math.round(f.mid + Math.sin(a) * d * 0.8); if (t < 0.6) buf.rect(x, y, u > 0.7 ? 1 : 2, u > 0.7 ? 1 : 2, i % 3 ? "gold4" : "glow4"); }
    // and where you were, a hole in the shape of nobody much
    if (t > 0.46 && t < 0.86) { const [x, y] = [m.hx || 20, m.hy || h - 30]; const q = Math.min(1, (t - 0.46) * 6); puff(buf, x, y - 18, 26 * q, "purple3", 0.9); buf.oval(Math.round(x), Math.round(y - 30), 7 * q, 8 * q, "ink"); for (let j = 0; j < 24 * q; j += 1) { const half = 5 + j * 0.28; for (let i = -half; i <= half; i += 1) if (bayer(Math.round(x + i), j) > j * 0.5 - 3) buf.set(Math.round(x + i), Math.round(y - 24 + j), "ink"); } }
    void tick;
  },
  // All of Its Arms. In from every side of the picture, and the hands close.
  arms({ buf }, t, tick, m) {
    const { w, h } = buf;
    const go = t < 0.42 ? (t / 0.42) ** 2 * 0.62 : t < 0.52 ? 0.62 + ((t - 0.42) / 0.1) * 0.38 : t < 0.8 ? 1 : 1 - ((t - 0.8) / 0.2) ** 2;
    const [tx, ty] = [m.hx || w * 0.2, (m.hy || h - 40) - 18];
    // the dark comes in first, and stays longest at the edges
    for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const d = Math.max(Math.abs(x / w - 0.5), Math.abs(y / h - 0.5)) * 2; if ((d * 0.9 + 0.1) * Math.min(1, t * 3) * Math.min(1, (1 - t) * 6) * 13 > bayer(x, y) + 1) buf.px[y * w + x] = IDX.shade0; }
    for (let n = 0; n < 13; n += 1) {
      const a = (n / 13) * TAU + r(n, 3) * 0.4;
      const [x0, y0] = [w / 2 + Math.cos(a) * w * 0.78, h / 2 + Math.sin(a) * h * 0.8];
      const [x1, y1] = [tx + Math.cos(a) * 15, ty + Math.sin(a) * 19]; // a ring of hands, round you
      const long = 130; const reach = Math.max(0, go * 1.12 - r(n, 4) * 0.12);
      let last = null;
      for (let i = 0; i <= long * reach; i += 1) {
        const u = i / long; const sway = Math.sin(u * 7 + tick / 7 + n * 2) * 17 * u * (1 - u) * 2.4;
        const x = x0 + (x1 - x0) * u - Math.sin(a) * sway; const y = y0 + (y1 - y0) * u + Math.cos(a) * sway; const half = 7 * (1 - u) + 2;
        if (i % 3 === 0) puff(buf, x, y, half + 5, "ink", 0.55, 1); buf.oval(Math.round(x), Math.round(y), half, half, "ink");
        if (i % 4 && half > 2.5) buf.set(Math.round(x + Math.sin(a) * half * 0.8), Math.round(y - Math.cos(a) * half * 0.8), "shade3");
        last = [x, y];
      }
      if (last && reach > 0.5) for (let f = -1; f <= 1; f += 1) { const b = a + Math.PI + f * (t > 0.5 ? 0.35 : 0.8); buf.line(Math.round(last[0]), Math.round(last[1]), Math.round(last[0] + Math.cos(b) * 7), Math.round(last[1] + Math.sin(b) * 7), "ink", 2); }
    }
    if (t > 0.5 && t < 0.6) wash(buf, "red2", (0.6 - t) * 130);
  },
  // The Light Was Calling. Everything bright goes into the eye, and comes back.
  becalyn(view, t, tick, m) {
    const { buf } = view; const { w, h } = buf;
    const f = m.foes.find((o) => o.id === "becalyn") || { x: w * 0.7, mid: h * 0.4 };
    const heart = [f.x, f.top !== undefined ? f.top + (f.mid - f.top) * 0.32 : f.mid - 30]; // its eye
    const inn = Math.min(1, t / 0.5);
    if (t < 0.56) {
      for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const d = Math.hypot(x - heart[0], y - heart[1]) / w; const v = inn * 1.25 - (1 - Math.min(1, d * 2.2)) * 0.9 * (1 - inn * 0.4); if (v > (bayer(x, y) + 0.5) / 16) buf.px[y * w + x] = IDX.shade0; }
      for (let i = 0; i < 90; i += 1) { const u = Math.min(1, Math.max(0, inn * 1.7 - r(i, 1) * 0.7)); if (u >= 1) continue; const x = w * r(i, 2) + (heart[0] - w * r(i, 2)) * u ** 2; const y = h * r(i, 3) + (heart[1] - h * r(i, 3)) * u ** 2 - Math.sin(u * Math.PI) * 16; buf.rect(Math.round(x), Math.round(y), 2, 2, i % 3 ? "gold4" : "ember3"); }
      // and in the last of the dark, the eye, open as wide as it goes
      const R = 5 + inn * 14; const lid = Math.min(1, 0.25 + inn * 0.9 + (t > 0.47 ? 0.25 : 0));
      puff(buf, heart[0], heart[1], R * 2.1, "red1", 0.75 * inn); puff(buf, heart[0], heart[1], R * 1.6, "gold4", inn * 0.8);
      const [ex, ey] = [Math.round(heart[0]), Math.round(heart[1])]; const look = Math.round(Math.max(-1, Math.min(1, ((m.hx || 0) - ex) / 60)) * R * 0.35);
      buf.oval(ex, ey, R + 2, R * 0.72 * lid + 2, "ink"); buf.oval(ex, ey, R, R * 0.72 * lid, "bone4");
      buf.oval(ex + look, ey + 1, R * 0.44, R * 0.44 * lid, "red2"); buf.oval(ex + look, ey + 1, R * 0.34, R * 0.34 * lid, "red3"); buf.oval(ex + look, ey + 1, R * 0.18, R * 0.26 * lid, "ink"); buf.set(ex + look - 2, ey - 2, "bone4");
      return;
    }
    const u = (t - 0.56) / 0.44;
    for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
      const a = Math.atan2(y - heart[1], x - heart[0]); const d = Math.hypot(x - heart[0], y - heart[1]) / w;
      const ray = grain(Math.floor((a + 4) * 9), 4, 5) * 0.55 + (Math.sin(a * 14 + tick / 5) * 0.5 + 0.5) * 0.2;
      const v = Math.min(1.6, u * 7) - d * (0.5 + ray) - u * 1.7;
      const b = (bayer(x, y) + 0.5) / 16;
      if (v > b) buf.px[y * w + x] = IDX[v > 0.9 + b * 0.4 ? "bone4" : v > 0.6 + b * 0.3 ? "gold4" : v > 0.32 + b * 0.3 ? "ember3" : "red2"];
      else if (1 - u * 1.2 > b) buf.px[y * w + x] = IDX.shade0;
    }
  },
};
