/*
  Lamplight Keep: what a hit looks like.

  One burst for each type, drawn fresh every frame from how far through
  it is, and one enormous one for each boss. t runs from 0 to 1.
*/

import { IDX, bayer, grain } from "./pixels.js?v=k3";
import { puff } from "./dots.js?v=k3";
import { SPELLS } from "./spells.js?v=k3";

// Brightest first.
export const HUES = {
  plain: ["bone4", "bone3", "paper2", "stone3"], fire: ["ember4", "ember3", "ember2", "ember1"], frost: ["ice4", "ice3", "ice2", "ice1"], storm: ["gold4", "gold3", "purple3", "purple2"],
  steel: ["steel4", "steel3", "steel2", "steel1"], root: ["leaf3", "moss3", "leaf2", "moss2"], stone: ["stone3", "bone1", "stone2", "stone1"], light: ["glow4", "gold4", "gold3", "glow3"], shadow: ["purple4", "purple3", "purple2", "purple1"],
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
// A speck with some light in it: a dot, a bead, or a little star.
export const glint = (buf, x, y, n, k) => { if (n < 2) { buf.set(x, y, k); return; } if (n < 3) { buf.rect(x, y, 2, 2, k); return; } buf.rect(x - 2, y, 5, 1, k); buf.rect(x, y - 2, 1, 5, k); buf.rect(x - 1, y - 1, 3, 3, k); buf.set(x, y, "bone4"); };
// Older names for the same things.
const WAS = { stone: "crush", steel: "pierce", frost: "ice", storm: "lightning", light: "plain", shadow: "dark", root: "growth" };

// What hangs about afterwards: smoke off a fire, dust off a stone, cold off
// the ice, spores off anything that grew. Thick at first, and then it's dots,
// and then it's nothing. [colours, how far up, how wide it spreads, from when, where from]
const AFTER = {
  fire: [["shade3", "shade2", "stone2"], 46, 16, 0.3, 4], crush: [["paper2", "paper1", "paper3"], 12, 40, 0.24, 26], ice: [["ice4", "ice3", "ice2"], -4, 46, 0.12, 26],
  growth: [["leaf4", "leaf3", "moss3"], 26, 34, 0.4, 14], lightning: [["purple2", "shade3", "purple1"], 30, 14, 0.35, 6], dark: [["purple1", "ink", "shade1"], 20, 34, 0.1, 6],
};
// whole: smoke you can't see through, that shrinks.
function after(buf, e, t, k, whole = false) {
  const a = AFTER[WAS[e.type] || e.type];
  if (!a || t < a[3]) return;
  const u = (t - a[3]) / (1 - a[3]);
  const out = 1 - (1 - u) ** 2;
  for (let i = 0; i < 7; i += 1) { const side = (i - 3) / 3; puff(buf, e.x + side * a[2] * k * (0.35 + out * 0.8) + Math.sin(u * 5 + i * 2) * 3 * k, e.y + a[4] * k - out * a[1] * k * (0.5 + r(i, e.seed + 4) * 0.8), (8 + r(i, e.seed + 5) * 7) * k * (0.6 + out * 0.6) * (whole ? (1 - u) * 0.72 : 1), a[0][i % 3], whole ? 9 : (1 - u) * 0.95); }
}
// The light off it, on the air round it: brightest colour in the middle, and gone at the edge.
function halo(buf, e, t, k, K) {
  if (e.type === "plain") return; // a thump has no light in it
  const v = Math.sin(Math.min(1, t * 1.9 + 0.12) * Math.PI) * 0.36;
  if (v <= 0.03) return;
  const R = (32 + t * 20) * k;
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
  if (!view.lit) halo(view.buf, e, t, k, K); // where the place itself lights up (lamps.js) there's no need of one
  after(view.buf, e, t, k, view.lit);
  if (e.big && e.type !== "plain" && t < 0.6) for (let i = 0; i < 3; i += 1) ring(view.buf, e.x, e.y, t * 90 * k - i * 1.4, K[Math.min(3, i)], Math.round((110 + t * 420) / (i + 1)), 0.75);
  (SPELLS[WAS[e.type] || e.type] || SPELLS.plain)(view.buf, e, t, k, K);
  void tick;
}

/* ---------- the enormous ones ----------
   view.k is how many dots there are to one of the game's units, so all of it's the same size on any screen. */

const at = (x, y) => (bayer(x, y) + 0.5) / 16;
const wash = (buf, k, n) => { for (let i = 0; i < buf.px.length; i += 1) if (bayer(i % buf.w, Math.floor(i / buf.w)) < n) buf.px[i] = IDX[k]; };
const lim = (v) => Math.max(0, Math.min(1, v));
// A sheet of paper with writing on it, curling up at one corner. heads: what's across the top in red.
function sheet(buf, x, y, w, h, seed, heads) {
  const [X, Y, W, H] = [Math.round(x), Math.round(y), Math.round(w), Math.round(h)], curl = Math.round(W * (0.16 + r(seed, 40) * 0.16)), line = Math.max(3, Math.round(H / 8));
  for (let j = -1; j <= H; j += 1) for (let i = -1; i <= W; i += 1) {
    const a = X + i, b = Y + j; if (a < 0 || b < 0 || a >= buf.w || b >= buf.h) continue;
    const fold = i + j - (W + H - curl); if (fold > 1) continue;
    if (i < 0 || j < 0 || i === W || j === H || fold > 0) { buf.set(a, b, "ink"); continue; }
    if (fold > -curl * 0.8 && i > W - curl - 1 && j > H - curl - 1) { buf.set(a, b, (fold + curl) / curl > at(a, b) ? "paper1" : "paper2"); continue; }
    let c = (j / H) * 0.6 + (i / W) * 0.25 + (r(i * 3 + seed, j) - 0.5) * 0.12 > at(a, b) * 0.9 + 0.12 ? "paper3" : "paper4";
    const n = Math.floor(j / line), row = j % line;
    if (heads && n === 1) { if (i > W * 0.12 && i < W * 0.88) c = (i + j) % 5 ? "red2" : "red3"; } else if (n > (heads ? 1 : 0) && n < 7 && row >= line * 0.45 && row < line * 0.45 + Math.max(1, line * 0.22) && i > W * 0.12 && i < W * (0.9 - r(n + seed, 8) * 0.3) && grain(i >> 1, n + seed, 21) > 0.24) c = "paper1";
    buf.set(a, b, c);
  }
  if (heads) { const n = Math.max(1, Math.round(W / 11)); buf.oval(X + (W >> 1), Y + n + 1, n, n, "steel2"); buf.set(X + (W >> 1) - 1, Y + n, "bone4"); }
}

export const ULTS = {
  // Rent Day. The notices go up, and then the claw comes down.
  landlord({ buf, k }, t) {
    const { w, h } = buf;
    for (let i = 0; i < 28; i += 1) { const u = lim(t * 2.4 - r(i, 1) * 0.8); if (u <= 0) continue; const z = (15 + r(i, 4) * 5) * k; sheet(buf, w * r(i, 2) + (1 - u) * 60 * k - z / 2, h * (0.06 + r(i, 3) * 0.86) - (1 - u) * 120 * k, z, z * 1.3, i * 13, true); }
    if (t > 0.46 && t < 0.5) wash(buf, "bone4", (0.5 - t) * 160);
  },
  // The Whole Wood. It comes up through the floor.
  tangle({ buf, k, lit }, t) {
    const { w, h } = buf;
    if (t > 0.1 && t < 0.9) for (let i = 0; i < 40; i += 1) { const u = (t * 2 + r(i, 1)) % 1, x = Math.round(w * r(i, 2) + Math.sin(u * 9 + i) * 8 * k), y = Math.round(h * (1.05 - u * (0.6 + r(i, 3) * 0.6))), z = Math.round((1 + r(i, 4) * 1.6) * k); for (let a = -z; a <= z; a += 1) for (let b = -z; b <= z; b += 1) if (Math.abs(a + b * Math.sin(u * 12 + i)) + Math.abs(b) * 1.6 < z) buf.set(x + a, y + b, a + b < 0 ? "leaf3" : "leaf1"); } // leaves, going up
    if (!lit && t > 0.42 && t < 0.48) wash(buf, "leaf2", (0.48 - t) * 100);
  },
  // Thirty Years of Service. One cut, the width of the world.
  captain({ buf, k }, t, tick, m) {
    const { w, h } = buf;
    if (t < 0.42) { wash(buf, "ink", Math.min(9, t * 40)); return; }
    if (t > 0.46 && t < 0.51) wash(buf, "steel4", (0.51 - t) * 200);
    const u = lim((t - 0.46) / 0.3); if (u > 0 && u < 1) for (let i = 0; i < 26; i += 1) { const a = Math.PI * (1.08 + r(i, 1) * 0.84), v = (40 + r(i, 2) * 90) * k, x = (void w, void h, (m.hx || 0) + 10 * k) + Math.cos(a) * v * u, y = (m.hy || h) + Math.sin(a) * v * u + u * u * 60 * k; buf.rect(Math.round(x), Math.round(y), u < 0.5 ? 3 : 2, 2, i % 3 ? "gold4" : "bone4"); }
  },
  // High Tide. It goes dark blue first, from the top, with the rain in it.
  undertow({ buf, k }, t) {
    const { w, h } = buf;
    if (t < 0.46) { const v = Math.min(1, t * 4); for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) if ((1.1 - y / h) * v > at(x, y)) buf.px[y * w + x] = IDX.blue0; }
    for (let i = 0; i < 90; i += 1) { const u = (t * 5 + r(i, 1)) % 1; if (t > 0.72) break; const x = w * (r(i, 2) * 1.2) - u * 40 * k, y = h * u; buf.line(Math.round(x), Math.round(y), Math.round(x - 3 * k), Math.round(y + 9 * k), i % 3 ? "blue3" : "ice3", 1); }
    if (t > 0.46 && t < 0.5) wash(buf, "ice4", (0.5 - t) * 160);
  },
  // Lights Out.
  umber(view, t, tick, m) {
    const { buf, k } = view;
    const f = m.foes.find((o) => o.id === "umber") || { x: buf.w / 2, mid: buf.h * 0.4 };
    const [fx, fy] = f.fire || [f.x, f.mid], [hx, hy] = [m.hx || 0, (m.hy || buf.h) - 26 * k], u = lim((t - 0.54) / 0.1), out = lim((t - 0.72) / 0.24);
    // the dark comes in as far as the light he's holding; when it's thrown, the only light there is goes over to you
    const R = Math.max(0, 1 - t / 0.42) ** 1.4 * buf.w * 0.9 + 34 * k, big = (20 + u * 58) * k; // and you're never quite in the dark
    for (let y = 0; y < buf.h; y += 1) for (let x = 0; x < buf.w; x += 1) {
      const d = Math.min((Math.hypot(x - fx, y - fy) - R * (1 - u * 0.55)) / (13 * k), (Math.hypot(x - hx, y - hy) - big) / (13 * k)), b = at(x, y); if (d * (1 - out) - out * 0.9 > b) buf.px[y * buf.w + x] = IDX[d > 0.6 + b * 0.9 ? "ink" : "shade0"];
    }
  },
  // Sits Down. The sky goes green, and then it lands.
  pondman({ buf, k }, t, tick, m) {
    const { w, h } = buf, X0 = Math.max((m.hx || w * 0.2) + 8 * k, 66 * k);
    const down = t < 0.46 ? (t / 0.46) ** 3 : t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
    // the shadow it throws, before it gets here
    if (t < 0.46) for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const d = Math.hypot((x - X0) / (w * (0.12 + down * 0.3)), (y - (m.hy || h * 0.86) - 5 * k) / (9 * k + down * 9 * k)), b = at(x, y); if ((1 - d) * (0.5 + down * 0.4) > b) buf.px[y * w + x] = IDX.shade0; }
    if (t > 0.46 && t < 0.9) { const u = (t - 0.46) / 0.44; for (let i = 0; i < 46; i += 1) { const a = Math.PI * r(i, 1), v = 0.4 + r(i, 2) * 0.8, x = X0 + Math.cos(a) * w * 0.6 * u * v, y = h * 0.86 - Math.sin(a) * 150 * k * u * v + 170 * k * u * u; const z = (1 + r(i, 3) * 2) * k * (1 - u * 0.5); buf.oval(Math.round(x), Math.round(y), z, z * 1.2, i % 3 ? "moss3" : "ice2"); buf.set(Math.round(x - z * 0.4), Math.round(y - z * 0.4), "bone4"); } } // what was in the pond
  },
  // The Last Chapter. The page turns, and you're on it.
  bookwyrm({ buf, k }, t) {
    const { w, h } = buf;
    if (t < 0.72) for (let i = 0; i < 40; i += 1) { const u = (t * 2.2 + r(i, 1)) % 1; const z = (7 + (i % 4) * 2.4) * k; sheet(buf, w * (1.1 - u * 1.3) + Math.sin(u * 9 + i) * 10 * k, h * r(i, 2) + Math.sin(u * 7 + i * 2) * 16 * k, z * (0.55 + 0.45 * Math.abs(Math.cos(u * 8 + i))), z * 1.25, i * 7, false); }
    if (t < 0.3) return;
    const u = lim((t - 0.3) / 0.3);
    const edge = w * (1.15 - u * 1.3);
    const out = Math.max(0, (t - 0.8) * 5);
    const tall = 11 * k;
    for (let y = 0; y < h; y += 1) {
      const lean = edge + (Math.sin((y / h) * Math.PI) * 16 - (y / h) * 18) * k * (1 - u);
      const row = (y % tall) / k, line = Math.floor(y / tall);
      for (let x = Math.max(0, Math.floor(lean)); x < w; x += 1) {
        const b = at(x, y); if (b < out) continue;
        const d = (x - lean) / k, X = x / k;
        const letter = row > 3 && row < 7.6 && X > 12 && x < w - 12 * k - r(line, 7) * w * 0.4 && grain(Math.floor(X / 9), line, 22) > 0.16;
        const words = letter && (row > 4.4 || grain(Math.floor(X / 3), line, 24) > 0.7) && grain(Math.floor(X * 1.4), Math.floor(row * 1.4) + line * 9, 21) > 0.5;
        // the ink comes in as it's written, left to right, line by line
        const wrote = (t - 0.56) * 5 * h > y;
        const shade = 0.12 + (y / h) * 0.3 + (grain(x >> 1, y >> 1, 3) - 0.5) * 0.16 + (x > w - 14 * k ? 0.3 : 0);
        buf.px[y * w + x] = IDX[u < 1 && d < 1 ? "ink" : u < 1 && 1 - d / 18 > b ? (1 - d / 9 > b ? "paper0" : "paper1") : words && wrote ? "ink" : shade > b ? "paper3" : "paper4"] ?? IDX.paper1;
      }
    }
  },
  // And That Was You. He reads the light out of the picture, and then you.
  gloam(view, t, tick, m) {
    const { buf, k } = view; const { w, h } = buf;
    const f = m.foes.find((o) => o.id === "gloam") || { x: w * 0.7, mid: h * 0.4 };
    const lines = 1 - Math.max(0, t - 0.78) / 0.22;
    for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
      const d = Math.hypot(x - f.x, (y - f.mid) * 1.1); const a = Math.atan2(y - f.mid, x - f.x);
      // rings of dark, closing on him
      const v = Math.sin(d / (9 * k) + t * 34 + Math.sin(a * 5) * 0.5 + Math.sin(a * 13 + t * 20) * 0.16) * 0.5 + 0.5;
      const all = Math.min(1, t * 2.4) * lines, b = at(x, y);
      const z = (v * 0.75 + (d / w) * 0.9 - 0.18) * all;
      if (z > b) buf.px[y * w + x] = IDX[v > 0.8 ? "purple0" : "shade0"]; else if (all > 0.5 && z > b - 0.13) buf.px[y * w + x] = IDX[v > 0.6 ? "purple2" : "blue2"];
    }
    for (let i = 0; i < 60; i += 1) { const u = (t * 2.4 + r(i, 1)) % 1; const a = r(i, 2) * TAU + u * 3.4; const d = (1 - u) * w * 0.8; const x = Math.round(f.x + Math.cos(a) * d); const y = Math.round(f.mid + Math.sin(a) * d * 0.8); if (t < 0.6) glint(buf, x, y, u > 0.7 ? 1 : i % 4 ? 2 : 3, i % 3 ? "gold4" : "glow4"); }
  },
  // All of Its Arms. In from every side of the picture, and the hands close.
  arms({ buf, k }, t, tick, m) {
    const { w, h } = buf;
    const go = t < 0.42 ? (t / 0.42) ** 2 * 0.62 : t < 0.52 ? 0.62 + ((t - 0.42) / 0.1) * 0.38 : t < 0.8 ? 1 : 1 - ((t - 0.8) / 0.2) ** 2;
    const [tx, ty] = [m.hx || w * 0.2, (m.hy || h - 40 * k) - 18 * k];
    // the dark comes in first, and stays longest at the edges
    for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const d = Math.max(Math.abs(x / w - 0.5), Math.abs(y / h - 0.5)) * 2; if ((d * 0.9 + 0.1) * Math.min(1, t * 3) * Math.min(1, (1 - t) * 6) * 0.82 > at(x, y) + 0.05) buf.px[y * w + x] = IDX.shade0; }
    for (let n = 0; n < 13; n += 1) {
      const a = (n / 13) * TAU + r(n, 3) * 0.4, [S, C] = [Math.sin(a), Math.cos(a)];
      const [x0, y0] = [w / 2 + C * w * 0.78, h / 2 + S * h * 0.8];
      const [x1, y1] = [tx + C * 15 * k, ty + S * 19 * k]; // a ring of hands, round you
      const long = Math.round(130 * k); const reach = Math.max(0, go * 1.12 - r(n, 4) * 0.12);
      let last = null;
      for (let pass = 0; pass < 2; pass += 1) for (let i = 0; i <= long * reach; i += 1) {
        const u = i / long; const sway = Math.sin(u * 7 + tick / 7 + n * 2) * 17 * k * u * (1 - u) * 2.4;
        const x = x0 + (x1 - x0) * u - S * sway; const y = y0 + (y1 - y0) * u + C * sway; const half = (7 * (1 - u) + 2) * k;
        if (!pass) { if (i % 6 === 0) puff(buf, x, y, half + 5 * k, "ink", 0.55, 1); buf.oval(Math.round(x), Math.round(y), half, half, "ink"); last = [x, y]; continue; }
        if (half > 1.6 * k) { // a lit side in dots, and thorns down the back of it
          for (let j = 0; j < half * 0.8; j += 1) { const q = half - 1 - j, [X, Y] = [Math.round(x + S * q), Math.round(y - C * q)]; if (0.85 - j / (half * 0.8) > at(X & 255, Y & 255)) buf.set(X, Y, j < 2 ? "purple2" : "shade2"); }
          if (i % Math.round(11 * k) === 0) for (let j = 0; j < 5 * k; j += 1) { const z = Math.max(0, 1.6 * k * (1 - j / (5 * k))); buf.oval(Math.round(x - S * (half + j) + C * j * 0.6), Math.round(y + C * (half + j) + S * j * 0.6), z, z, "ink"); }
        }
      }
      if (last && reach > 0.5) for (let f = -1; f <= 1; f += 1) { const b = a + Math.PI + f * (t > 0.5 ? 0.35 : 0.8); for (let j = 0; j < 9 * k; j += 1) { const c = b - f * (j / (9 * k)) * 0.7, z = 1.5 * k * (1 - j / (9 * k)); buf.oval(Math.round(last[0] + Math.cos(c) * j), Math.round(last[1] + Math.sin(c) * j), z, z, "ink"); } }
    }
    if (t > 0.5 && t < 0.6) wash(buf, "red2", (0.6 - t) * 130);
  },
  // The Light Was Calling. Everything bright goes into the eye, and comes back.
  becalyn(view, t, tick, m) {
    const { buf, k } = view; const { w, h } = buf;
    const f = m.foes.find((o) => o.id === "becalyn") || { x: w * 0.7, mid: h * 0.4 };
    const heart = f.eye || [f.x, f.top !== undefined ? f.top + (f.mid - f.top) * 0.42 : f.mid - 30 * k]; // its eye
    const inn = Math.min(1, t / 0.5);
    if (t < 0.56) {
      for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const d = Math.hypot(x - heart[0], y - heart[1]) / w; const v = inn * 1.25 - (1 - Math.min(1, d * 2.2)) * 0.9 * (1 - inn * 0.4); if (v > at(x, y)) buf.px[y * w + x] = IDX[v > 0.7 + at(x, y) ? "ink" : "shade0"]; }
      for (let i = 0; i < 130; i += 1) { const u = lim(inn * 1.7 - r(i, 1) * 0.7); if (u >= 1) continue; const X = w * r(i, 2), Y = h * r(i, 3), p = (q) => [X + (heart[0] - X) * q ** 2, Y + (heart[1] - Y) * q ** 2 - Math.sin(q * Math.PI) * 16 * k]; for (let j = 5; j >= 0; j -= 1) { const [x, y] = p(Math.max(0, u - j * 0.012)); if (j) buf.set(Math.round(x), Math.round(y), "ember2"); else glint(buf, Math.round(x), Math.round(y), i % 4 ? 2 : 3, i % 3 ? "gold4" : "ember3"); } }
      return;
    }
    const u = (t - 0.56) / 0.44;
    for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
      const a = Math.atan2(y - heart[1], x - heart[0]); const d = Math.hypot(x - heart[0], y - heart[1]) / w;
      const ray = grain(Math.floor((a + 4) * 9), 4, 5) * 0.55 + (Math.sin(a * 14 + tick / 5) * 0.5 + 0.5) * 0.2 + (Math.sin(a * 41 - tick / 8) * 0.5 + 0.5) * 0.1;
      const v = Math.min(1.6, u * 7) - d * (0.5 + ray) - u * 1.7;
      const b = at(x, y);
      if (v > b) buf.px[y * w + x] = IDX[v > 0.9 + b * 0.4 ? "bone4" : v > 0.6 + b * 0.3 ? "gold4" : v > 0.32 + b * 0.3 ? "ember3" : "red2"];
      else if (1 - u * 1.2 > b) buf.px[y * w + x] = IDX.shade0;
    }
  },
};
