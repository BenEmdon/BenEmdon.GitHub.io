/*
  The Long Road to Dawnspire: what's behind a fight. The same clean
  dithered dots as the title (places.js), painted once at the size of the
  window. floor is the row the ground starts on. The bottom left corner is
  kept plain, because that's where you're stood.
*/

import { settle } from "./light.js?v=k3";
import { INK, Sheet, bayer, grain, sky as air, cloud, hill, stone, roof, slot, tree, house, heap, lawn, meadow, flowers, more, swell } from "./places.js?v=k3";

more({
  s1: "#fdeac0", s2: "#f8dca4", s3: "#f0cc8c", s4: "#e6bb78", s5: "#d29c5c", s6: "#b8794a", // sand
  c1: "#fcd498", c2: "#eeb074", c3: "#d8885a", c4: "#b4644a", c5: "#8c4840", c6: "#5c2c38", // red rock
  p1: "#ffdcb0", p2: "#f8bc94", p3: "#e08c7c", p4: "#b8646c", p5: "#84405c", // pink rock
  w1: "#dfeef6", w2: "#9cdcec", w3: "#68c0dc", w4: "#3490cc", w5: "#2470b4", w6: "#1c5698", // sea
  d1: "#9cc4e4", d2: "#6088bc", d3: "#40609c", d4: "#2c477c", d5: "#1c2c60", d6: "#0d1747", d7: "#c0f8f0", d8: "#48b4c8", d9: "#1f80ac", // cave
  f1: "#c8e08c", f2: "#90b868", f3: "#5c945a", f4: "#3e7452", f5: "#28584a", f6: "#1a3f3c", f7: "#10282c", f8: "#e8f4b8", // wood
  g1: "#fff0a4", g2: "#f4cc64", g3: "#dcac48", g4: "#b8843c", g5: "#8c5c30", // gold grass
  h1: "#f0d4b4", h2: "#cca898", h3: "#a47c7c", h4: "#7c5464", h5: "#54344e", h6: "#341c3c", h7: "#c88c6c", h8: "#b87a5c", h9: "#a86a50", h0: "#8c5444", // halls
  l1: "#c0c8d4", l2: "#8f9cb2", l3: "#66728f", l4: "#465070", l5: "#2c3454", l6: "#181c38", l7: "#c8fce4", l8: "#54c4ac", l9: "#249890", l0: "#147478", // cellars
  v1: "#b8a8dc", v2: "#8474b8", v3: "#5c5490", v4: "#463e72", v5: "#342c5a", v6: "#201a40", v7: "#100c2c", v8: "#e8e0ff", // tower
  n1: "#0a0e30", n2: "#142050", n3: "#203474", n4: "#345098", // night
});
/* ---------- the hour and the weather ---------- */

more({
  a1: "#6a78b8", a2: "#a08abc", a3: "#e09a92", a4: "#f8bc7c", a5: "#fddc9c", // sunset
  e1: "#8a98cc", e2: "#bca6cc", e3: "#ecb8c0", e4: "#fcdcc0", // dawn
  i1: "#6c7c94", i2: "#8494a8", i3: "#9caaba", i4: "#b0bcc8", // rain
  j1: "#b0bcc8", j2: "#c2ccd4", j3: "#d2dadc", // fog
  m1: "#f8f4e0", m2: "#dcdcd0", m3: "#3c4c88", m4: "#8c9cd8", // the moon, its ring, a star
  m5: "#fffbe4", y1: "#4f9ad6", y2: "#7cbce4", y3: "#b4dcec", y4: "#e4ecdc", y5: "#fcecc0", y6: "#fcdc90", // the sun, and the desert's sky
  o1: "#070a24", o2: "#0c1338", o3: "#16245c", // the dead of night
});
const SKIES = { sunset: ["a1", "a2", "a3", "a4", "a5"], dusk: ["a1", "a2", "a3", "a4", "a5"], dawn: ["e1", "e2", "e3", "e4"], night: ["n1", "n2", "n3", "n4"], gloom: ["n2", "n3", "n4", "m3"], deep: ["o1", "o2", "o3", "n3"], rain: ["i1", "i2", "i3", "i4"], fog: ["j1", "j2", "j3"] };
// What the light does to everything that isn't the sky itself.
const LIGHTS = { sunset: [255, 204, 168], dusk: [172, 148, 168], dawn: [232, 204, 220], night: [118, 134, 204], gloom: [150, 162, 216], deep: [92, 102, 176], rain: [172, 186, 212] };
const OWN = new Set(["n1", "n2", "n3", "n4", ...[1, 2, 3, 4, 5].map((n) => `a${n}`), ...[1, 2, 3, 4].flatMap((n) => [`e${n}`, `i${n}`, `m${n}`]), "j1", "j2", "j3", "o1", "o2", "o3", "m5"].map((k) => { const n = parseInt(INK[k].slice(1), 16); return ((255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }));
const dark = (hour) => ["night", "deep", "gloom"].includes(hour);
let NOW = null; // the sky the next one's painted under
// The sun, and the sky lit up in dots around it.
function disc(s, x, y, r, hour) {
  const [a, b, c] = { dawn: ["m1", "e4", "e4"], day: ["m5", "y5", "y6"] }[hour] || ["m5", "a5", "a5"];
  for (let j = Math.floor(y - r * 4); j < y + r * 4; j += 1) for (let i = Math.floor(x - r * 4); i < x + r * 4; i += 1) { const d = Math.hypot(i - x, j - y); if (d < r + 1.4) s.set(i, j, d < r ? a : c); else if (bayer(i, j) + 0.5 < (1 - (d - r) / (r * 3)) * 12) s.set(i, j, b); }
}
function sky(s, to, tones, now = NOW, sun = null) {
  if (!now) { air(s, to, tones); return; }
  const { hour, weather } = now, wet = weather === "rain" || weather === "fog";
  air(s, to, dark(hour) ? SKIES[hour] : SKIES[wet ? weather : hour] || tones);
  if (!dark(hour) && !wet) { const low = ["sunset", "dusk", "dawn"].includes(hour), x = low ? Math.round(s.w * 0.36) : sun && sun[0], y = low ? Math.round(to * 0.6) : sun && sun[1]; if (low || sun) disc(s, x, y, low ? 16 : 13, hour); }
  if (!dark(hour) || wet) return;
  for (let i = 0; i < (s.w * to) / 330; i += 1) { const x = Math.floor(grain(i, 1, 61) * s.w), y = Math.floor(grain(i, 2, 61) ** 1.3 * to * 0.8), k = grain(i, 3, 61); s.set(x, y, k > 0.6 ? "m1" : "m4"); if (k > 0.94) { s.set(x - 1, y, "m4"); s.set(x + 1, y, "m4"); s.set(x, y - 1, "m4"); s.set(x, y + 1, "m4"); } }
  const mx = Math.round(s.w * 0.3), my = Math.round(to * 0.24); // behind you, where nobody stands in front of it
  for (let y = my - 26; y < my + 26; y += 1) for (let x = mx - 26; x < mx + 26; x += 1) { const d = Math.hypot(x - mx, y - my); if (d < 24 && bayer(x, y) < (24 - d) * 0.9) s.set(x, y, "m3"); }
  s.oval(mx, my, 9, 9, "m1"); for (const [a, b, r] of [[-3, -2, 2], [3, 3, 1.6], [2, -4, 1.2]]) s.oval(mx + a, my + b, r, r, "m2");
}
// A wood in fog: one cool grey-green, paler the further off.
const HAZE = ["1c3434", "2c504c", "44746a", "6c9a8a", "9ec0ac", "cad6dc"].map((q) => { const [r, g, b] = [0, 2, 4].map((i) => parseInt(q.slice(i, i + 2), 16)); return [r * 0.3 + g * 0.59 + b * 0.11, ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0]; });
// The hour laid into the picture itself, once, before it's kept: the light, fog that thickens with distance, wet ground.
function weathered(s, { hour, weather, under, dark: black }, f, wood) {
  const L = black ? LIGHTS.deep : under ? null : dark(hour) ? LIGHTS[hour] : LIGHTS[weather === "rain" ? "rain" : hour], { px, w, h } = s, dim = black || ((dark(hour) || hour === "night") && hour !== "dusk");
  if (L) for (let i = 0; i < px.length; i += 1) {
    const c = px[i]; if (!c || (s.air ? s.air[i] : OWN.has(c))) continue;
    let r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    // After dark the colour goes out of things before the light does, so grass and sand and stone are all one blue-grey, and only what burns stays warm.
    if (dim) { const v = r * 0.3 + g * 0.59 + b * 0.11, warm = r > 205 && r - b > 78 ? 1 : 0; if (warm) { r *= 0.94; g *= 0.84; b *= 0.66; } else { const k = 0.62; r = (r + (v - r) * k) * L[0] / 255; g = (g + (v * 1.02 - g) * k) * L[1] / 255; b = (b + (v * 1.04 - b) * k) * L[2] / 255; } } else { if (hour === "dusk") { const v = r * 0.3 + g * 0.59 + b * 0.11; r += (v - r) * 0.34; g += (v - g) * 0.34; b += (v - b) * 0.34; } r = (r * L[0]) / 255; g = (g * L[1]) / 255; b = (b * L[2]) / 255; }
    if (weather === "rain" && dark(hour)) { r *= 0.88; g *= 0.92; }
    px[i] = ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
  }
  if (under) return;
  // Snow lies on whatever's flat in long low drifts, thin where it's been blown about, and it banks up unevenly where the trees or the hills begin.
  if (weather === "snow") { const T = dark(hour) ? [86, 102, 140] : [222, 228, 236]; for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const i = y * w + x, c = px[i]; if (!c || (s.air && s.air[i])) continue; const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255, v = (r * 0.3 + g * 0.59 + b * 0.11) / 255, rim = f + 14 + (swell(x + 300, 7, 46, 31) - 0.5) * 34 + (swell(x, 3, 13, 33) - 0.5) * 16, near = y > f - 8, lies = Math.min(1, (y - rim) / 26) * 1.2 + (swell(x + 900, (y - f) * 3.1, 58, 9) - 0.5) * 1.7 + (swell(x, (y - f) * 2.6, 19, 12) - 0.5) * 0.7, up = g > r ? 0.4 : 0.26, deep = near ? (lies > (bayer(x, y) - 7.5) / 26 ? 0.88 : y < rim ? up : 0.2) : up, k = deep * (v > 0.13 ? 1 : v * 7), lit = 0.62 + v * 0.58;
    px[i] = ((255 << 24) | (Math.round(b + (Math.min(255, T[2] * lit) - b) * k) << 16) | (Math.round(g + (Math.min(255, T[1] * lit) - g) * k) << 8) | Math.round(r + (Math.min(255, T[0] * lit) - r) * k)) >>> 0; } }
  if (weather === "fog") { const T = dark(hour) ? [98, 112, 160] : wood ? [172, 196, 188] : [206, 214, 218]; for (let y = 0; y < h; y += 1) { const far = y < f ? 0.34 + 0.4 * (y / f) ** 2 : 0.74 * Math.max(0, 1 - (y - f) / ((h - f) * 0.7)) ** 1.4; for (let x = 0; x < w; x += 1) { const k = Math.min(0.84, far); if (k < 0.03) continue; const c = px[y * w + x], v = (c & 255) * 0.3 + ((c >> 8) & 255) * 0.59 + ((c >> 16) & 255) * 0.11, m = k * 0.8, r = (c & 255) * (1 - m) + v * 0.94 * m, g = ((c >> 8) & 255) * (1 - m) + v * 1.03 * m, b = ((c >> 16) & 255) * (1 - m) + v * m; if (wood && (y - f + 10) / 70 < (bayer(x, y) + 0.5) / 16 && !dark(hour)) { const u = (v + ((T[0] * 0.3 + T[1] * 0.59 + T[2] * 0.11) - v) * k * 0.8), j = HAZE.findIndex((q) => q[0] > u), hi = HAZE[j < 0 ? HAZE.length - 1 : j], lo = HAZE[j < 0 ? HAZE.length - 1 : Math.max(0, j - 1)], z = hi === lo ? 1 : ((u - lo[0]) / (hi[0] - lo[0]) - 0.5) * 1.9 + 0.5; px[y * w + x] = (z > (bayer(x, y) + 0.5) / 16 ? hi : lo)[1]; continue; }
      px[y * w + x] = ((255 << 24) | (Math.round(b + (T[2] - b) * k) << 16) | (Math.round(g + (T[1] - g) * k) << 8) | Math.round(r + (T[0] - r) * k)) >>> 0; } } }
  if (weather === "rain") for (let i = 0; i < (w * (h - f)) / 5200; i += 1) { // puddles, with the sky in them, small far off and lying flat
    const x = grain(i, 1, 63) * w, y = f + 66 + grain(i, 2, 63) * (h - f - 70), r = (5 + grain(i, 3, 63) * 13) * ((y - f) / 110); const [a, b, c] = dark(hour) ? ["n4", "n3", "n2"] : ["i3", "i2", "i1"];
    s.oval(x, y, r, r * 0.26 + 1, c); s.oval(x, y + 0.6, r - 1.4, r * 0.24, b); s.rect(Math.round(x - r * 0.5), Math.round(y), Math.round(r * 0.6), 1, a);
  }
}

const half = (x, y) => (bayer(x, y) - 7.5) / 16;
const fill = (s, y0, y1, fn) => { for (let y = Math.max(0, y0); y < Math.min(s.h, y1); y += 1) for (let x = 0; x < s.w; x += 1) { const c = fn(x, y); if (c) s.set(x, y, c); } };
const pick = (x, y, v, t, k = 1) => t[Math.max(0, Math.min(t.length - 1, Math.floor(v * t.length + half(x, y) * k)))];
const put = (s, tone, y0, y1, tones) => { for (let y = Math.max(0, y0); y < Math.min(s.h, y1); y += 1) for (let x = 0; x < s.w; x += 1) { const q = tone[y * s.w + x]; if (q >= 0) s.set(x, y, tones[q]); } };
const GREEN = [..."fedcba"], WOOD = ["f7", "f6", "f5", "f4", "f3", "f2"], DEEP = ["f7", "f7", "f6", "f6", "f5", "f4"], GOLD = ["g5", "g5", "g4", "g3", "g2", "g1"];
const puffs = (s, n, y1, seed) => { for (let i = 0; i < n; i += 1) cloud(s, Math.round(grain(i, 1, seed) * s.w), Math.round(8 + grain(i, 2, seed) * (y1 - 14)), grain(i, 3, seed) > 0.7 ? 1.5 : 1); };

// Sand: one lean for the whole place, a crisp crest and the shade running out behind it.
function sand(s, y0, tones, line, seed = 5) {
  fill(s, y0, s.h, (x, y) => { const k = 1 + (y - y0) / 70, q = (x * 0.3 + (y - y0) * 1.9 / k + (swell(x, y * 2, 62, seed) - 0.5) * 74) / 58, u = q - Math.floor(q), a = Math.max(0, Math.min(1, (swell(x + Math.floor(q) * 91, y * 2, 70, seed + 1) - 0.4) * 5)); if (a > 0.55 && u > 0.1 && u < 0.125) return line; return pick(x, y, 0.4 + ((u < 0.1 ? 0.04 : 0.95 - (u - 0.1) * 0.95) - 0.4) * a, [tones[0], tones[1], tones[1], tones[2]], 0.9); });
}
function slabs(s, y0, tones, line, seed = 3) { // big floor stones, squarer the nearer they are
  let y = y0, r = 0, th = 5; while (y < s.h) { const wd = th * 3.6; for (let j = 0; j < th && y + j < s.h; j += 1) for (let x = 0; x < s.w; x += 1) { const o = x + (r % 2) * wd * 0.5 - s.w / 2, i = Math.floor(o / wd), u = o / wd - i; s.set(x, y + j, j === th - 1 || u * wd < 1 ? line : pick(x, y + j, 0.5 + (grain(i, r, seed) - 0.5) * 0.5 + (u + j / th - 1) * 0.24, tones, 1)); } y += th; r += 1; th = Math.round(th * 1.28 + 1); }
}
function boards(s, y0, tones, line, seed = 3) { let y = y0, r = 0, th = 4; while (y < s.h) { const wd = th * 11; for (let j = 0; j < th && y + j < s.h; j += 1) for (let x = 0; x < s.w; x += 1) { const o = x + grain(r, 1, seed) * wd, i = Math.floor(o / wd); s.set(x, y + j, j === th - 1 || o % wd < 1 ? line : j === 0 ? tones[0] : pick(x, y + j, 0.5 + (grain(i, r, seed) - 0.5) * 0.7, tones, 0.8)); } y += th; r += 1; th = Math.min(14, Math.round(th * 1.2 + 0.6)); } }
// A wall of bricks, darker to the sides and the top so the light falls in the middle.
function wall(s, y0, y1, tones, line, { bw = 14, bh = 7, lit = 0.62, seed = 2 } = {}) { fill(s, y0, y1, (x, y) => { const r = Math.floor((y - y1) / bh), o = x + (r & 1) * bw * 0.5, i = Math.floor(o / bw); if ((((y - y1) % bh) + bh) % bh === bh - 1 || Math.floor(o) % bw === 0) return line; const d = Math.hypot((x - s.w * lit) / (s.w * 0.62), (y - (y0 + y1) * 0.56) / ((y1 - y0) * 0.9)); return pick(x, y, Math.min(0.99, d * 0.92 + (grain(i, r, seed) - 0.5) * 0.22), tones, 1); }); }
function pillar(s, x, y0, y1, w, tones, line) { for (let y = y0; y < y1; y += 1) for (let i = 0; i < w; i += 1) s.set(x + i, y, i === 0 || i === w - 1 ? line : (y - y0) % 24 === 23 ? line : pick(x + i, y, i / w, tones, 0.9)); for (const [a, b, h] of [[y0, 3, 5], [y1 - 7, 3, 7]]) for (let y = a; y < a + h; y += 1) for (let i = -b; i < w + b; i += 1) s.set(x + i, y, y === a ? tones[0] : i === -b || i === w + b - 1 || y === a + h - 1 ? line : pick(x + i, y, (i + b) / (w + b * 2), tones, 0.9)); }
// A tall window with a round top. paint(x, y) is what's outside.
function pane(s, x, y, w, h, frame, line, paint) { const r = w / 2; for (let j = -3; j < h + 3; j += 1) for (let i = -3; i < w + 3; i += 1) { const inside = (a, b, m) => a >= -m && a < w + m && b < h + m && (b >= r ? true : (a + 0.5 - r) ** 2 + (b + 0.5 - r) ** 2 < (r + m) ** 2); if (!inside(i, j, 3)) continue; s.set(x + i, y + j, !inside(i, j, 1) ? frame : !inside(i, j, 0) ? line : i === Math.floor(r) || (j > r && (j - Math.floor(r)) % 13 === 0) ? line : paint(x + i, y + j)); } }
const spread = (w, each, first = 0.5) => { const n = Math.max(1, Math.round(w / each)); return Array.from({ length: n }, (_, i) => Math.round(((i + first) / n) * w)); };
function spikes(s, y0, n, tall, seed, tones, up = false) { for (let i = 0; i < n; i += 1) { const x = grain(i, 1, seed) * s.w, w = 5 + grain(i, 2, seed) * 11, h = tall * (0.35 + grain(i, 3, seed) * 0.65); for (let j = 0; j < h; j += 1) { const r = Math.round((w / 2) * (1 - (j / h) ** 1.25)); for (let k = -r; k <= r; k += 1) s.set(Math.round(x + k), up ? y0 - j : y0 + j, k === -r || k === r ? tones[3] : pick(k + 50, j, 0.5 + k / (r * 2 + 1), tones.slice(0, 3), 0.9)); } } }

export const PAINT = {
  wick(s, w, h, f) {
    sky(s, f, "qrs"); puffs(s, Math.round(w / 60), f * 0.62, 4);
    const top = (x) => f - 24 - Math.sin(x / 44 + 1) * 9 - Math.sin(x / 19) * 3; hill(s, top, f + 6, "cde", 30); for (const x of spread(w, 26)) if (grain(x, 1) > 0.3) tree(s, x, Math.round(top(x)) + 2, 4 + Math.floor(grain(x, 2) * 3));
    const near = (x) => f - 9 - Math.sin(x / 60 + 3) * 4; hill(s, near, f + 6, "bbc", 30); for (const x of spread(w, 58, 0.62)) house(s, x - 12, Math.round(near(x)) + 3, 19 + Math.floor(grain(x, 4) * 6), 12);
    fill(s, f, h, (x, y) => { lawn(s, x, y); return null; });
    put(s, heap(w, f + 10, (x, y) => (y > f - 9 - Math.sin(x / 30) * 2 && y < f + 3 ? 1 : 0), { r: 8, seed: 6, lift: (x, y) => (f - 3 - y) * 0.028 }), f - 26, f + 10, GREEN); fill(s, f + 3, f + 9, (x, y) => (bayer(x, y) < 9 - (y - f - 3) * 1.5 && s.px[y * w + x] ? null : null));
    meadow(s, f + 18, h, 8, () => true); flowers(s, Math.round((w * (h - f)) / 700), f + 14, h - 4, 12, () => true);
  },
  desert(s, w, h, f) {
    sky(s, f, ["q", "r", "s", "t", "s1"]); s.oval(w * 0.72, f * 0.3, 15, 15, "s1"); s.oval(w * 0.72, f * 0.3, 12, 12, "l");
    for (const [i, x] of spread(w, 110, 0.3).entries()) { const t = 26 + grain(i, 1, 7) * 26, r = 20 + grain(i, 2, 7) * 26; for (let y = Math.round(f - 10 - t); y < f + 4; y += 1) { const k = r + (y - (f - 10 - t)) * 0.28 + (Math.floor((y - f) / 6) & 1) * 2; for (let a = -k; a <= k; a += 1) { const v = (a / k + 1) / 2; s.set(Math.round(x + a), y, y < f - 7 - t ? "c1" : (y - Math.floor(f)) % 6 === 0 ? "c4" : pick(Math.round(x + a), y, v, ["c2", "c2", "c3", "c4"], 1)); } } }
    for (const [k, base, tall, sd] of [[70, f + 2, 16, 1], [46, f + 14, 13, 4]]) { const ridge = (x) => base - 4 - Math.abs(Math.sin(x / k + sd)) ** 0.8 * tall; for (let x = 0; x < w; x += 1) { const y0 = Math.round(ridge(x)); for (let y = y0; y < f + 26; y += 1) s.set(x, y, y === y0 ? "s1" : ridge(x + 2 - (y - y0) * 1.5) < ridge(x - 2 - (y - y0) * 1.5) ? pick(x, y, (y - y0) / 40, ["s2", "s3"], 1) : pick(x, y, 1 - (y - y0) / 30, ["s3", "s4", "s5"], 1)); } }
    sand(s, f + 14, ["s2", "s3", "s4"], "s5");
  },
  seaside(s, w, h, f) {
    const z = f - 34; sky(s, z, "qrst"); puffs(s, Math.round(w / 52), z * 0.7, 9);
    fill(s, z, f + 8, (x, y) => pick(x, y, 1 - (y - z) / (f + 8 - z), ["w3", "w4", "w5", "w6"], 1)); for (let i = 0; i < w / 3; i += 1) { const y = z + 2 + Math.floor(grain(i, 1, 6) ** 0.8 * 36), n = 2 + Math.floor(((y - z) / 40) * 7); for (let k = 0; k < n; k += 1) s.set(Math.floor(grain(i, 2, 6) * w) + k, y, i % 3 ? "w3" : "w1"); }
    const bx = Math.round(w * 0.6); s.rect(bx, z - 13, 1, 13, "g"); for (let j = 0; j < 10; j += 1) s.rect(bx + 1, z - 12 + j, 1 + Math.floor(j * 0.8), 1, j > 6 ? "t" : "l"); s.rect(bx - 5, z - 1, 13, 2, "i"); s.rect(bx - 4, z + 1, 11, 1, "g");
    for (const [x0, x1, t] of [[-30, w * 0.24, 46], [w * 0.88, w + 40, 30]]) for (let x = Math.max(0, Math.round(x0)); x < Math.min(w, x1); x += 1) { const e = x0 < 0 ? (x1 - x) / 24 : (x - x0) / 20, y0 = Math.round(z + 4 - t * Math.min(1, e ** 0.6) - Math.sin(x / 9) * 1.4); for (let y = y0; y < z + 9; y += 1) { const d = y - y0, st = Math.floor((x + Math.floor(grain(Math.floor(x / 9), 1, 3) * 5)) / 9); s.set(x, y, d === 0 ? "a" : d < 5 ? (bayer(x, y) < d * 3 ? "c" : "b") : d === 5 ? "p5" : (x + Math.floor(grain(st, 1, 3) * 5)) % 9 === 0 ? "p5" : pick(x, y, 0.25 + d / 60 + grain(st, 2, 3) * 0.3, ["p1", "p2", "p3", "p4"], 1)); } }
    const shore = (x) => f + 8 + Math.sin(x / 40 + 1) * 5 + Math.sin(x / 17) * 1.6 - (x / w) * 8; fill(s, f - 8, h, (x, y) => { const d = y - shore(x); return d < -6 ? null : d < -3 ? "w2" : d < 0 ? "l" : null; }); sand2(s, shore, h);
  },
  // Where the Landlord lives: the same shore, with what's left of a ship lying across it.
  wreck(s, w, h, f) {
    PAINT.seaside(s, w, h, f);
    const x0 = w * 0.3, x1 = w * 1.06, up = (x) => { const u = (x - x0) / (x1 - x0); return f + 6 - 18 - 64 * u ** 1.5 - (u < 0.16 ? (0.16 - u) * 190 : 0); }, low = (x) => f + 12 + Math.sin(x / 21) * 2 - Math.max(0, x0 + 26 - x) * 0.9;
    const hole = (x, y) => { const u = (x - w * 0.62) / 40, v = (y - f + 16) / 25; return u * u + v * v < 1 + Math.sin(Math.atan2(v, u) * 7) * 0.16; };
    // masts first, so the ship stands in front of them
    for (const [x, tall, lean] of [[w * 0.56, 84, -0.24], [w * 0.88, 66, 0.12]]) for (let j = 0; j < tall; j += 1) { const y = Math.round(up(x) + 8 - j), c = Math.round(x + j * lean); s.rect(c, y, 4, 1, "h"); s.set(c + 1, y, "i"); s.set(c + 2, y, "g"); }
    { const y = up(w * 0.56) - 56, c = w * 0.56 - 16; for (let i = -30; i < 26; i += 1) { const a = Math.round(c + i), b = Math.round(y - i * 0.24); s.rect(a, b, 1, 3, "g"); s.set(a, b, "i"); const drop = 30 + Math.sin(i / 5) * 5 + grain(i >> 2, 3, 8) * 14 - Math.abs(i) * 0.3; if (Math.abs(i + 2) < 24) for (let j = 3; j < drop; j += 1) { const bag = Math.sin((j / drop) * Math.PI) * 5; if (grain((i + 60) >> 2, j >> 2, 5) > 0.93) continue; s.set(a + Math.round(bag), b + j, i === -26 || j > drop - 2 ? "o" : pick(a, b + j, 0.24 + ((i + 30) / 56) * 0.5 + (Math.floor((i + 30) / 9) & 1 ? 0.12 : 0), ["m", "m", "n", "o"], 0.8)); } } }
    for (let x = Math.max(0, Math.round(x0)); x < Math.min(w, x1); x += 1) for (let y = Math.round(up(x)); y < low(x); y += 1) {
      const top = y - up(x), plank = Math.floor((y - up(x) * 0.62) / 6), seam = Math.floor(y - up(x) * 0.62) % 6 === 0;
      if (hole(x, y)) { const rib = wrapv(x + (y - f) * 0.16, 13); s.set(x, y, rib < 3 ? (rib < 1 ? "i" : "g") : bayer(x, y) < 3 ? "h" : "N"); continue; }
      if (grain(Math.floor(x / 15), plank, 12) > 0.94 && top > 14) { s.set(x, y, "h"); continue; }
      s.set(x, y, top < 2 ? "k" : top < 5 ? "K" : top < 6 ? "h" : seam ? "h" : (Math.floor(x + plank * 11) % 34 === 0) ? "h" : pick(x, y, 0.14 + (y - up(x)) / 110 + grain(Math.floor((x + plank * 11) / 34), plank, 4) * 0.34, ["j", "i", "i", "g", "g"], 0.9));
    }
    for (let i = 0; i < 3; i += 1) { const x = w * 0.76 + i * 27, y = up(x) + 24; s.rect(Math.round(x), Math.round(y), 13, 12, "h"); s.rect(Math.round(x) + 2, Math.round(y) + 2, 9, 8, "P"); s.rect(Math.round(x) + 6, Math.round(y) + 2, 1, 8, "h"); s.rect(Math.round(x) + 2, Math.round(y) + 5, 9, 1, "h"); s.rect(Math.round(x) + 2, Math.round(y) + 7, 9, 3, "O"); } // somebody's home
    for (let i = 0; i < w / 6; i += 1) { const x = Math.round(x0 + grain(i, 1, 14) * (w - x0)), y = Math.round(low(x) - 2 - grain(i, 2, 14) * 9), n = 1 + Math.floor(grain(i, 3, 14) * 3); s.oval(x, y, n, n * 0.8, grain(i, 4, 14) > 0.5 ? "u" : "d"); }
    for (let x = Math.round(x0) - 6; x < w; x += 1) { const y = Math.round(low(x)); for (let j = -3; j < 5; j += 1) if (bayer(x, y + j) < 9 - Math.abs(j) * 1.6) s.set(x, y + j, j < 0 ? "s2" : "s5"); }
    barrel(s, Math.round(w * 0.2), f + 24, 0); barrel(s, Math.round(w * 0.2) + 13, f + 28, 1);
    for (let i = 0; i < 26; i += 1) { const x = w * 0.3 + grain(i, 1, 15) * 22, y = f + 28 + grain(i, 2, 15) * 5; s.rect(Math.round(x), Math.round(y), 2, 1, i % 3 ? "k" : "P"); }
  },
  cave(s, w, h, f) {
    fill(s, 0, h, (x, y) => { const d = Math.hypot((x - w * 0.62) / (w * 0.6), (y - f * 0.62) / (f * 0.95)); return pick(x, y, d * 0.95 + (swell(x, y, 18, 4) - 0.5) * 0.18, ["d3", "d4", "d5", "d6"], 1); });
    for (let i = 0; i < w / 7; i += 1) { const x = Math.floor(grain(i, 1, 9) * w), y = Math.floor(grain(i, 2, 9) * f), n = 3 + Math.floor(grain(i, 3, 9) * 7); for (let k = 0; k < n; k += 1) s.set(x + k, y + (k > n / 2 ? 1 : 0), "d5"); }
    const fx = Math.round(w * 0.62); fill(s, 0, f + 2, (x, y) => (Math.abs(x - fx) < 13 + Math.sin(y / 9) * 1.4 ? (grain(x, y >> 4, 6) > 0.74 ? "d7" : (x * 7) % 5 < 2 ? "d8" : "d9") : Math.abs(x - fx) < 16 ? "d6" : null));
    spikes(s, 0, Math.round(w / 15), f * 0.46, 3, ["d2", "d3", "d4", "d6"]); spikes(s, f + 6, Math.round(w / 34), 34, 8, ["d2", "d3", "d4", "d6"], true);
    fill(s, f, h, (x, y) => pick(x, y, 0.3 + (y - f) / (h - f) * 0.5 + (swell(x, y * 2.6, 70, 6) - 0.5) * 0.7, ["d3", "d3", "d4", "d5"], 1)); fill(s, f, f + 24, (x, y) => { const u = ((x - fx) / (w * 0.24)) ** 2 + ((y - f - 8) / 9) ** 2; return u < 0.8 ? pick(x, y, u, ["d8", "d9", "d9"], 1) : u < 1 ? "d7" : u < 1.14 ? "d6" : null; });
    for (const [a, b] of [[0.14, -5], [0.32, 2], [0.86, -2], [0.95, 8]]) crystal(s, Math.round(w * a), f + 8 + b, 10 + Math.round(grain(b + 9, 1) * 8));
  },
  ruins(s, w, h, f) {
    wall(s, 0, f, ["s4", "s5", "s6", "c4", "c5"], "c5", { bw: 18, bh: 9 }); for (const x of spread(w, 96)) { pillar(s, x - 38, 0, f + 2, 13, ["s2", "s4", "s5", "s6"], "c6"); s.rect(x + 2, f - 50, 26, 50, "c6"); s.oval(x + 14.5, f - 50, 13, 12, "c6"); fill(s, f - 62, f, (a, y) => (a > x + 4 && a < x + 26 && ((a - x - 15) / 11) ** 2 + (y < f - 50 ? ((y - f + 50) / 10) ** 2 : 0) < 1 ? "B" : null)); }
    slabs(s, f, ["s3", "s4", "s5"], "s6"); drift(s, f, ["s2", "s3"], 4); beams(s, w * 0.5, f, h, "s2");
  },
  forest(s, w, h, f) {
    fill(s, 0, f + 4, (x, y) => pick(x, y, Math.abs(x - w * 0.6) / (w * 0.7) + (1 - y / f) * 0.35, ["f8", "f1", "f2", "f3", "f4"], 1));
    for (const [n, a, c, d, sd] of [[24, 3, "f3", "f4", 1], [36, 6, "f4", "f5", 2], [62, 11, "f5", "f6", 3]]) for (const x0 of spread(w, n)) { const x = x0 + Math.round((grain(x0, 1, sd) - 0.5) * n * 0.7), t = a + Math.floor(grain(x0, 2, sd) * a * 0.5); for (let y = 0; y < f + 5; y += 1) { const k = t / 2 + Math.max(0, y - f + 8) * 0.5; for (let i = -Math.floor(k); i <= k; i += 1) s.set(x + i + Math.round(Math.sin(y / 34 + x0) * 2), y, a > 9 ? (i < -k + 1.5 ? "f7" : i > k - 1.2 ? "f7" : pick(x + i, y, 0.2 + (i / k + 1) * 0.42, [c, d, "f7"], 1)) : pick(x + i, y, (i / k + 1) / 2, [c, d], 0.9)); } }
    fill(s, f, h, (x, y) => pick(x, y, 0.34 + (swell(x, y * 2.2, 50, 3) - 0.4) * 1.1 + ((y - f) / (h - f)) * 0.22, ["f2", "f3", "f3", "f4"], 1));
    put(s, heap(w, f, (x, y) => (y < 26 + Math.sin(x / 26) * 9 + Math.abs(x - w * 0.6) * 0.1 ? 1 : 0), { r: 13, seed: 4, lift: () => -0.1 }), 0, f, DEEP);
    put(s, heap(w, f + 12, (x, y) => (y > f - 7 - Math.sin(x / 22) * 4 && y < f + 3 && Math.abs(x - w * 0.6) > w * 0.13 ? 1 : 0), { r: 9, seed: 9, lift: (x, y) => (f - 5 - y) * 0.03 }), f - 30, f + 12, WOOD);
    meadow(s, f + 16, h, 5, () => true); flowers(s, Math.round((w * (h - f)) / 1700), f + 16, h - 4, 5, () => true);
  },
  field(s, w, h, f) {
    sky(s, f, ["q", "r", "s", "t"]); puffs(s, Math.round(w / 38), f * 0.72, 15); const tx = Math.round(w * 0.3); s.rect(tx, f - 44, 5, 34, "s"); s.rect(tx + 3, f - 44, 2, 34, "r"); roof(s, tx - 2, f - 52, 9, 8, "rrq"); s.rect(tx + 1, f - 41, 3, 3, "q");
    hill(s, (x) => f - 14 - Math.sin(x / 70) * 6, f + 4, ["g2", "g3", "b", "c"], 30);
    fill(s, f - 4, h, (x, y) => { const k = 1 + (y - f) / 40, r = Math.floor((y - f + 4 + Math.sin(x / (22 * k)) * 3 * k) / (5 * k)); return pick(x, y, 0.42 + (swell(x, y * 3, 110, 8) - 0.5) * 0.6 + (r & 1) * 0.16, ["g2", "g2", "g3", "g3", "g4"], 1); });
    const x0 = Math.round(w * 0.84); s.rect(x0 - 2, f - 34, 5, 34, "h"); s.rect(x0 - 2, f - 34, 2, 34, "g"); put(s, heap(w, f, (x, y) => (((x - x0) / 34) ** 2 + ((y - f + 50) / 24) ** 2 < 1 ? 1 : 0), { r: 10, seed: 7, lift: (x, y) => (f - 52 - y) * 0.012 }), 0, f, ["g5", "K", "J", "O", "k", "g1"]);
    ears(s, f + 10, h); flowers(s, Math.round((w * (h - f)) / 900), f + 14, h - 4, 3, () => true);
  },
  halls(s, w, h, f) {
    wall(s, 0, f, ["h1", "h2", "h3", "h4", "h5"], "h5", { bw: 20, bh: 9 });
    for (const x of spread(w, 92)) { pane(s, x - 13, Math.round(f * 0.2), 26, Math.round(f * 0.55), "h1", "h6", (a, b) => pick(a, b, b / f, ["q", "r", "s", "t"], 1)); for (let y = 0; y < f * 0.62; y += 1) for (let i = 0; i < 17; i += 1) { if (y > f * 0.62 - 7 && Math.abs(i - 8) < 7 - (f * 0.62 - y)) continue; s.set(x + 37 + i, y, i === 0 || i === 16 ? "k" : pick(x + i, y, i / 17, ["G", "G", "H"], 0.9)); } s.oval(x + 45.5, f * 0.3, 4, 4, "k"); s.oval(x + 45.5, f * 0.3, 2, 2, "H"); }
    s.rect(0, f - 9, w, 9, "h5"); s.rect(0, f - 9, w, 1, "h2"); boards(s, f, ["h7", "h8", "h9"], "h0"); beams(s, w * 0.5, f, h, "h1");
  },
  cellars(s, w, h, f) {
    wall(s, 0, f, ["l2", "l3", "l4", "l5"], "l5", { bw: 16, bh: 8 });
    for (const x of spread(w, 104)) { fill(s, Math.round(f * 0.24), f, (a, y) => { const t = f * 0.24 + 34, u = Math.hypot(a - x, y < t ? y - t : 0); return Math.abs(a - x) < 40 && u < 34 ? (u > 31 ? "l6" : pick(a, y, 0.3 + (y / f) * 0.5, ["l5", "l6"], 1)) : u < 40 && Math.abs(a - x) < 40 ? (Math.floor((y < t ? Math.atan2(y - t, a - x) * 7 : y / 8)) & 1 ? "l1" : "l2") : null; }); for (const [i, k] of [[-16, 0], [4, 1]]) barrel(s, x + i, f + 2, k); }
    slabs(s, f, ["l2", "l3", "l4"], "l5"); fill(s, f + 16, f + 30, (x, y) => { const e = f + 16 + Math.sin(x / 60) * 1.5; return y < e ? null : y < e + 2 ? "l6" : y > f + 28 ? "l1" : pick(x, y, (y - e) / 14, ["l0", "l9", "l9", "l8"], 1); });
  },
  spire(s, w, h, f) {
    wall(s, 0, f, ["v3", "v4", "v5", "v6"], "v6", { bw: 16, bh: 8 });
    for (const x of spread(w, 88)) { pane(s, x - 15, Math.round(f * 0.14), 30, Math.round(f * 0.68), "v2", "v7", (a, b) => (grain(a, b, 5) > 0.985 ? "v8" : pick(a, b, 1 - b / f, ["n4", "n3", "n2", "n1"], 1))); pillar(s, x + 38, 0, f + 2, 11, ["v2", "v3", "v4", "v5"], "v7"); }
    slabs(s, f, ["v3", "v4", "v5"], "v6"); const c = w * 0.6; fill(s, f, h, (x, y) => { const e = 40 + (y - f) * 0.7, d = Math.abs(x - c); return d < e ? (d > e - 3 ? "k" : pick(x, y, 0.5 + (y & 3 ? 0 : 0.2), ["A", "y", "z"], 0.8)) : null; });
  },
  roof(s, w, h, f) {
    sky(s, f, ["n1", "n2", "n3", "n4"]); for (let i = 0; i < (w * f) / 260; i += 1) s.set(Math.floor(grain(i, 1, 2) * w), Math.floor(grain(i, 2, 2) * f), i % 6 ? "n4" : "v8"); s.oval(w * 0.24, f * 0.26, 14, 14, "E"); s.oval(w * 0.24 - 5, f * 0.26 - 3, 12.5, 12.5, "n2");
    hill(s, (x) => f - 34 - Math.sin(x / 34) * 7 - Math.sin(x / 13 + 1) * 3, f, ["n4", "n3", "n2"], 26); for (let i = 0; i < w / 14; i += 1) s.rect(Math.floor(grain(i, 5, 2) * w), f - 20 + Math.floor(grain(i, 6, 2) * 9), 1, 1, "P");
    stone(s, 0, f - 9, w, 11, false, ["v2", "v3", "v4", "v6"]); for (let x = 0; x < w; x += 26) { stone(s, x, f - 20, 15, 11, false, ["v2", "v3", "v4", "v6"]); s.rect(x, f - 20, 15, 1, "v1"); }
    slabs(s, f + 2, ["v3", "v4", "v5"], "v6"); s.rect(0, f + 2, w, 2, "v7");
  },
};
const wrapv = (v, n) => ((v % n) + n) % n;
function sand2(s, shore, h) { const { w } = s; for (let x = 0; x < w; x += 1) for (let y = Math.max(0, Math.round(shore(x))); y < h; y += 1) { const d = y - shore(x), k = swell(x, y * 2, 60, 5); s.set(x, y, d < 13 ? pick(x, y, 1 - d / 15, ["s2", "s4", "s5"], 1) : pick(x, y, 0.3 + (k - 0.4) * 1.1, ["s1", "s2", "s2", "s3"], 1)); } for (let i = 0; i < (w * h) / 5200; i += 1) { const x = Math.floor(grain(i, 1, 4) * w), y = Math.floor(shore(x) + 18 + grain(i, 2, 4) * (h - shore(x) - 20)); s.rows([["....11..", "1111..11", "..22222."], [".1..1.", "1.11.1"], [".11.", "1221", "1.1."]][i % 3], x, y, { 1: "s5", 2: "s1" }); } }
function crystal(s, x, y, t) { for (const [a, k, l] of [[-5, 0.6, 3], [5, 0.7, 3], [0, 1, 4]]) for (let j = 0; j < t * k; j += 1) { const r = Math.min(l, (t * k - j) * 0.8); for (let i = -Math.floor(r); i <= r; i += 1) s.set(x + a + i + Math.round(a * j * 0.03), y - j, i <= -Math.floor(r) || i >= Math.floor(r) ? "d6" : i < 0 ? "d7" : i === 0 ? "d1" : "d8"); } }
function drift(s, f, tones, seed) { for (const side of [0, 1]) for (let x = 0; x < s.w * 0.3; x += 1) { const u = 1 - x / (s.w * 0.3), t = u ** 1.6 * 22; for (let y = Math.round(f + 7 - t); y < f + 7 + u * 5; y += 1) { const a = side ? s.w - 1 - x : x; s.set(a, y, y === Math.round(f + 7 - t) ? "s1" : pick(a, y, (y - f + t) / 40 + swell(a, y, 20, seed) * 0.3, tones, 1)); } } }
function beams(s, x, y0, h, c) { for (let y = y0; y < h; y += 1) for (let a = 0; a < s.w; a += 1) { const o = a - x - (y - y0) * 0.9; if (o > -30 && o < 26 + (y - y0) * 0.2 && bayer(a, y) < 4 - (y - y0) / 40) s.set(a, y, c); } }
function ears(s, y0, h) { const n = Math.round((s.w * (h - y0)) / 380); for (let i = 0; i < n; i += 1) { const x = Math.floor(grain(i, 1, 6) * s.w), y = Math.floor(y0 + grain(i, 2, 6) * (h - y0)); s.rows([["..1..", ".121.", ".121.", "..3..", ".3.3."], [".1..", "121.", ".31.", ".3.."]][i % 2], x, y - 4, { 1: "g1", 2: "g2", 3: "g5" }); } }
function barrel(s, x, y, k) { const t = 17 - k * 3; for (let j = 0; j < t; j += 1) { const r = 6 + Math.sin((j / t) * Math.PI) * 1.6; for (let i = -Math.floor(r); i <= r; i += 1) s.set(x + 6 + i, y - t + j, Math.abs(i) >= Math.floor(r) || j === t - 1 ? "h" : j === 3 || j === t - 5 ? "l3" : j === 0 ? "j" : pick(x + i, j, 0.5 + i / 14, ["j", "i", "g"], 0.9)); } }

/* ---------- what moves ---------- */

const R = (i, k = 1) => grain(i, k, 77), wrap = (v, n) => ((v % n) + n) % n;
const birds = (dot, t, n, y, c, w) => { for (let i = 0; i < n; i += 1) { const x = wrap(R(i) * w * 2 + t * (9 + i * 2), w + 40) - 20, v = y + R(i, 2) * 30 + Math.sin(t * 0.7 + i) * 3, up = Math.sin(t * 7 + i * 2) > 0 ? 1 : -1; dot(x - 2, v - up, c, 2); dot(x, v, c); dot(x + 1, v - up, c, 2); } };
const fire = (dot, t, x, y, a, b) => { const f = Math.floor(t * 9 + x); dot(x - 2, y, "h", 5, 2); dot(x - 1, y + 2, "h", 3, 5); dot(x - 2 + (f % 2), y - 4 - (f % 2), a, 4, 4); dot(x - 1 + (f % 3) - 1, y - 7 - (f % 2), b, 2, 4); const u = (t * 0.8 + x * 0.13) % 1; if (u < 0.7) dot(x + Math.sin(u * 9 + x) * 3, y - 8 - u * 16, b); };
const glint = (dot, t, n, x0, x1, y0, y1, c) => { for (let i = 0; i < n; i += 1) { const k = Math.sin(t * 1.3 + i * 2.4); if (k > 0.2) { const l = Math.round(k * 5); dot(x0 + R(i) * (x1 - x0) - l, y0 + R(i, 3) * (y1 - y0), c, l * 2); } } };
const LIFE = {
  wick(dot, t, w, h, f) { birds(dot, t, 3, f * 0.3, "x", w); for (let i = 0; i < w / 26; i += 1) dot(wrap(R(i) * w + t * (8 + R(i, 4) * 8), w), f - 6 + R(i, 2) * (h - f) + Math.sin(t * 1.4 + i * 2) * 6, i % 3 ? "l" : "I", Math.sin(t * 5 + i) > 0 ? 2 : 1); },
  desert(dot, t, w, h, f) { for (let i = 0; i < w / 14; i += 1) dot(wrap(R(i) * w + t * (34 + R(i, 4) * 40), w + 20) - 10, f + 4 + R(i, 2) ** 2 * (h - f), i % 3 ? "s1" : "s5", 2 + (i % 5)); birds(dot, t * 0.6, 2, f * 0.4, "c5", w); },
  seaside(dot, t, w, h, f) { glint(dot, t, Math.round(w / 9), 0, w, f - 30, f - 2, "w1"); birds(dot, t, 4, f * 0.4, "l", w); const k = Math.sin(t * 0.9) * 2.2; for (let x = 0; x < w; x += 2) { const y = f + 8 + Math.sin(x / 40 + 1) * 5 + Math.sin(x / 17) * 1.6 - (x / w) * 8 + k; dot(x, y, "l", 2); if (k > 0.4) dot(x, y - 1, "w2", 2); } },
  wreck(dot, t, w, h, f) { LIFE.seaside((x, y, ...o) => { if (x < w * 0.27 || y < f - 34) dot(x, y, ...o); }, t, w, h, f); for (let i = 0; i < 4; i += 1) { const u = (t * 0.22 + R(i, 8)) % 1; dot(w * 0.9 + Math.sin(u * 7 + i) * 4 + u * 10, f - 84 - u * 34, "u", u < 0.5 ? 3 : 2, 2); } },
  cave(dot, t, w, h, f) { const x = Math.round(w * 0.62); for (let i = 0; i < 30; i += 1) dot(x - 11 + R(i) * 22, wrap(R(i, 2) * f + t * (90 + R(i, 3) * 50), f), i % 3 ? "d7" : "d1", 1, 3 + (i % 5)); for (let i = 0; i < 10; i += 1) dot(x - 16 + R(i + Math.floor(t * 8)) * 32, f - 1 + R(i, 5) * 5, "l", 2); glint(dot, t, 12, w * 0.45, w * 0.8, f + 4, f + 14, "d7"); for (let i = 0; i < 4; i += 1) { const u = (t * 0.5 + R(i) * 3) % 3; if (u < 0.6) dot(R(i, 7) * w, 40 + u * u * 270, "d1", 1, 2); } },
  forest(dot, t, w, h, f) { for (let i = 0; i < w / 14; i += 1) { const a = Math.sin(t * 1.6 + i * 1.7); if (a > -0.1) dot(R(i) * w + Math.sin(t * 0.4 + i) * 9, f * 0.4 + R(i, 2) * (h - f * 0.5) + Math.cos(t * 0.5 + i * 2) * 7, a > 0.6 ? "f8" : "f1", a > 0.7 ? 2 : 1, a > 0.7 ? 2 : 1); } for (let i = 0; i < 5; i += 1) { const u = (t * 0.07 + R(i)) % 1; dot(R(i, 3) * w + Math.sin(u * 22) * 8, 30 + u * f, "f2", 2); } },
  field(dot, t, w, h, f) { birds(dot, t, 5, f * 0.35, "x", w); for (let i = 0; i < w / 11; i += 1) dot(wrap(R(i) * w + t * (26 + R(i, 4) * 26), w), f - 8 + R(i, 2) * (h - f) + Math.sin(t * 1.8 + i) * 5, i % 4 ? "g1" : "l", i % 3 ? 1 : 2); },
  halls(dot, t, w, h, f) { for (const x of spread(w, 92)) fire(dot, t, x - 32, f * 0.52, "O", "P"); for (let i = 0; i < 14; i += 1) dot(wrap(R(i) * w + t * 3, w), wrap(R(i, 2) * h - t * 4, h), "h1"); },
  cellars(dot, t, w, h, f) { for (const x of spread(w, 104)) fire(dot, t, x + 52, f * 0.5, "l8", "l7"); glint(dot, t, Math.round(w / 14), 0, w, f + 20, f + 26, "l7"); },
  spire(dot, t, w, h, f) { for (const x of spread(w, 88)) fire(dot, t, x + 43, f * 0.5, "v1", "v8"); for (let i = 0; i < 12; i += 1) { const u = (t * 0.05 + R(i)) % 1; dot(R(i, 3) * w + Math.sin(u * 14 + i) * 5, h - u * h, "v2"); } },
  roof(dot, t, w, h, f) { for (let i = 0; i < w / 10; i += 1) { const k = Math.sin(t * 2.1 + i * 1.9); if (k > 0.55) { const x = R(i) * w, y = R(i, 2) * f * 0.7; dot(x, y, "l"); if (k > 0.94) { dot(x - 1, y, "v8", 3); dot(x, y - 1, "v8", 1, 3); } } } for (let i = 0; i < 12; i += 1) dot(wrap(R(i, 6) * w + t * 60, w + 20) - 10, f * 0.6 + R(i, 7) * (h - f * 0.6), "v2", 4 + (i % 5)); },
  ruins(dot, t, w, h, f) { for (const x of spread(w, 96)) { fire(dot, t, x - 12, f * 0.5, "O", "P"); for (let i = 0; i < 8; i += 1) dot(x - 2 + R(i, 4) * 3, wrap(i * 21 + t * 120, f), "s2", 1, 5); } },
};
const kept = new Map();
// A piece of map to fight on, where there is one (stages.js puts itself here).
export const STAGE = { of: null, sky };
const DAYLIGHT = { day: true, dawn: true, sunset: true, dusk: true };
export function back(ctx, name, t, { w, h, floor, sky: up = null }) {
  // Everything here is counted in the picture's own dots: D of them to one of the game's units.
  const D = ctx.D || 1; w = Math.ceil(w * D); h = Math.ceil(h * D); floor = Math.round(floor * D);
  const map = STAGE.of && STAGE.of(name, up), n = PAINT[name] ? name : "wick", out = up && !up.under, now = up && { hour: out ? up.hour || "day" : "day", weather: out ? up.weather || "" : "", under: !out, dark: !!up.dark && !(map && STAGE.info(map).dim) }, hour = (up && up.hour) || "day", key = `${map || n}${map ? hour : ""}${w}x${h}x${floor}${now ? now.hour + now.weather + now.dark : ""}`;
  if (!kept.has(key)) {
    if (kept.size > 3) kept.delete(kept.keys().next().value);
    const s = new Sheet(w, h); NOW = now && !now.under ? now : null;
    try { if (!(map && STAGE.paint(s, map, floor, now, hour))) PAINT[n](s, w, h, floor); } finally { NOW = null; }
    if (now) weathered(s, now, floor, map === "arches");
    if (map) settle(s.px, w, h, !!now && (now.dark || ["night", "gloom", "deep", "dusk"].includes(now.hour) || now.weather === "fog"), now && now.weather === "fog" ? null : s.air);
    if (s.after) s.after();
    const c = s.canvas(); c.dots = true; kept.set(key, c);
  }
  if (up) up.drawn = true;
  ctx.drawImage(kept.get(key), 0, 0);
  const put = (x, y, a, b) => ctx.fillRect(x / D, y / D, a / D, b / D), dot = (x, y, c, a = 1, b = 1) => { ctx.fillStyle = INK[c]; put(Math.round(x), Math.round(y), a, b); };
  t /= 1000;
  const at = map && STAGE.info(map);
  if (at) STAGE.moves(put, ctx, map, t, w, floor, !now || !!DAYLIGHT[now.hour]);
  if (at && at.inside) { DUST(dot, t, w, h, at.fires ? "P" : "l"); return; }
  if (at && at.life === "bay") { if (!now || (DAYLIGHT[now.hour] && !now.weather)) birds(dot, t, 3, floor * 0.3, "l", w); if (!now || now.weather !== "rain") return; }
  if (!now || !["rain", "fog"].includes(now.weather)) { if (now && !DAYLIGHT[now.hour]) NIGHT(dot, t, w, h, floor, n); else LIFE[n](dot, t, w, h, floor); } else if (!(at && at.life) && (now.under || n === "seaside" || n === "wreck")) LIFE[n](dot, t, w, h, floor);
  if (now && now.weather === "rain") { ctx.fillStyle = "#7789a0"; for (let i = 0; i < w / 2.6; i += 1) { const v = 420 + R(i, 3) * 260, y = wrap(R(i, 2) * h + t * v, h + 20) - 10, x = wrap(R(i) * w - t * v * 0.22, w); put(Math.round(x), Math.round(y), 1, 4); put(Math.round(x) - 1, Math.round(y) + 4, 1, 4); } }
}
// Indoors: dust, in whatever light there is.
const DUST = (dot, t, w, h, c) => { for (let i = 0; i < w / 13; i += 1) { const a = Math.sin(t * 0.8 + i * 1.7); if (a > 0) dot(wrap(R(i) * w + t * (2 + R(i, 4) * 3), w), wrap(R(i, 2) * h - t * (2 + R(i, 3) * 4), h), c); } };
// After dark the birds have gone, and something else is about.
const NIGHT = (dot, t, w, h, f, n) => {
  if (["halls", "cellars", "spire", "ruins", "cave", "roof"].includes(n)) { LIFE[n](dot, t, w, h, f); return; }
  if (n === "seaside" || n === "wreck") { glint(dot, t, Math.round(w / 9), 0, n === "wreck" ? w * 0.27 : w, f - 30, f - 2, "m4"); return; }
  for (let i = 0; i < w / 16; i += 1) { const a = Math.sin(t * 1.5 + i * 1.7); if (a > 0) { const x = R(i) * w + Math.sin(t * 0.4 + i) * 10, y = f - 20 + R(i, 2) * (h - f + 10) + Math.cos(t * 0.5 + i * 2) * 7; dot(x, y, a > 0.6 ? "f8" : "f1", a > 0.75 ? 2 : 1, a > 0.75 ? 2 : 1); } }
};
