/*
  The Long Road to Dawnspire: the pictures that get the whole screen.

  Each is painted once at the size of the window, with the few things
  that move drawn over it. When the art has a backdrop of the same name
  (Look.backs.road and so on) that's used instead.
*/

import { Look } from "./look.js?v=k2";

const grain = (x, y, s = 1) => { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const wave = (x, s) => Math.sin(x / 47 + s) * 0.5 + Math.sin(x / 19 + s * 2.3) * 0.2 + Math.sin(x / 83 + s * 0.7) * 0.6;
const kept = new Map();
function still(id, w, h, fn) {
  const k = `${id}${w}x${h}`;
  if (!kept.has(k)) { if (kept.size > 8) kept.clear(); const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); fn(x, w, h); kept.set(k, c); }
  return kept.get(k);
}
const bands = (x, w, h, cols, to = h) => { const n = cols.length; for (let y = 0; y < to; y += 1) { const u = (y / to) * n - 0.5; const i = Math.max(0, Math.min(n - 1, Math.floor(u))); const f = u - i; for (let q = 0; q < w; q += 2) { x.fillStyle = cols[f > 0.62 + 0.3 * (((q >> 1) + y) % 2) && i < n - 1 ? i + 1 : i]; x.fillRect(q, y, 2, 1); } } };
const disc = (x, cx, cy, r, c, sq = 1) => { x.fillStyle = c; for (let j = -Math.floor(r * sq); j <= r * sq; j += 1) { const q = Math.floor(Math.sqrt(Math.max(0, r * r - (j / sq) ** 2))); x.fillRect(Math.round(cx) - q, Math.round(cy) + j, q * 2 + 1, 1); } };
function hill(x, w, h, base, tall, seed, [dark, mid, light], step = 1) {
  for (let i = 0; i < w; i += step) {
    const y = Math.round(base - wave(i, seed) * tall);
    x.fillStyle = mid; x.fillRect(i, y, step, h - y);
    x.fillStyle = light; x.fillRect(i, y, step, 2 + Math.floor(grain(i >> 2, seed, 4) * 3));
    if (grain(i, seed, 7) > 0.8) { x.fillStyle = dark; x.fillRect(i, y + 6 + Math.floor(grain(i, seed, 8) * (h - y)), 2, 1); }
  }
}
function cloud(x, cx, cy, s, cols) {
  const puffs = [[0, 0, 1], [-0.9, 0.24, 0.72], [0.95, 0.2, 0.78], [-0.4, -0.55, 0.78], [0.45, -0.62, 0.7], [0.05, -1.1, 0.55], [-1.6, 0.5, 0.45], [1.7, 0.48, 0.5]];
  for (const [n, dx, dy] of [[0, 0, 0], [1, -0.06, -0.09], [2, -0.12, -0.2]]) for (const [a, b, r] of puffs) disc(x, cx + (a + dx) * s, cy + (b + dy) * s, r * s * (1 - n * 0.12), cols[n]);
  x.clearRect(0, 0, 0, 0);
}
const tower = (x, cx, base, tall, c, lit) => { x.fillStyle = c; x.fillRect(cx - 2, base - tall, 5, tall); x.fillRect(cx - 4, base - tall - 5, 9, 6); x.fillRect(cx - 1, base - tall - 11, 3, 6); x.fillRect(cx - 12, base - tall * 0.3, 25, tall * 0.3); x.fillRect(cx - 9, base - tall * 0.42, 5, tall * 0.2); x.fillRect(cx + 6, base - tall * 0.38, 5, tall * 0.2); if (lit) { x.fillStyle = "#fff1b0"; x.fillRect(cx - 2, base - tall - 4, 5, 4); } };

// Him: a hill with one crooked tree on it. Mostly you'd never look twice.
function pondman(x, cx, cy, r, [dark, mid, light], breath = 0) {
  disc(x, cx, cy, r + breath, dark, 0.62);
  disc(x, cx, cy + 1, r - 1 + breath, mid, 0.61);
  disc(x, cx - r * 0.2, cy - r * 0.16, r * 0.66, light, 0.5);
  const [a, b] = [Math.round(cx + r * 0.2), Math.round(cy - r * 0.6 - breath)];
  x.fillStyle = "#4a3428";
  x.fillRect(a, b - 9, 2, 11); x.fillRect(a + 1, b - 13, 2, 5); x.fillRect(a - 3, b - 8, 4, 1);
  disc(x, a + 3, b - 16, 6, dark, 0.8); disc(x, a + 2, b - 17, 5, light, 0.7);
}

const hero = (ctx, g, x, y, act, dir, t, more = {}) => { const r = g.run || {}; Look.draw(ctx, `map/hero-${r.who === "him" ? "him" : "her"}`, x, y, { act, dir, t, gear: [...(r.wear || []), ...(more.gear || [])], neck: r.neck }); };
const own = (id, view, cut) => { const f = Look.backs && Look.backs[id]; if (!f) return false; f(view.ctx, (cut.age * 1000) / 60, { w: view.w, h: view.h, floor: Math.round(view.h * 0.7) }); return true; };

function road(view, cut, g) {
  const { ctx, w, h } = view;
  const t = cut.age;
  if (!own("road", view, cut)) {
    const horizon = Math.round(h * 0.56);
    ctx.drawImage(still("road", w, h, (x) => {
      bands(x, w, h, ["#5fa8dc", "#79bbe6", "#97cdee", "#b8def2", "#dcedec", "#f7efd8"], horizon + 20);
      cloud(x, w * 0.6, h * 0.3, Math.min(w, h) * 0.17, ["#c9dcec", "#eaf3f7", "#ffffff"]);
      cloud(x, w * 0.12, h * 0.42, Math.min(w, h) * 0.06, ["#cfe0ee", "#eef6f8", "#ffffff"]);
      tower(x, Math.round(w * 0.3), horizon + 2, Math.round(h * 0.13), "#8fb0c8", false);
      hill(x, w, h, horizon, h * 0.03, 2, ["#6f9fae", "#84b2b4", "#9cc4b8"]);
      hill(x, w, h, horizon + h * 0.05, h * 0.045, 5, ["#5f9a72", "#76b07c", "#94c688"]);
    }), 0, 0);
    // The hill behind the houses. It breathes, about twice a minute.
    pondman(ctx, w * 0.8, horizon + h * 0.13, Math.min(w, h) * 0.19, ["#4c8a52", "#66a85a", "#8cc468"], Math.round(Math.sin(t / 90)));
    ctx.drawImage(still("road2", w, h, (x) => {
      hill(x, w, h, horizon + h * 0.16, h * 0.03, 9, ["#4d8c4a", "#6cae50", "#a0cc5c"]);
      // The road: wide here, a thread by the time it gets there.
      for (let y = horizon + Math.round(h * 0.13); y < h; y += 1) { const u = (y - horizon - h * 0.13) / (h * 0.31); const mid = w * 0.42 + Math.sin(u * 4.4) * w * 0.14 * (1 - u * 0.5); const q = 1 + u * u * w * 0.1; x.fillStyle = "#c69a68"; x.fillRect(Math.round(mid - q - 1), y, Math.round(q * 2 + 2), 1); x.fillStyle = "#e8cc98"; x.fillRect(Math.round(mid - q), y, Math.round(q * 2), 1); }
      for (let i = 0; i < w / 5; i += 1) { const [a, b] = [Math.floor(grain(i, 1) * w), Math.floor(h * 0.78 + grain(i, 2) * h * 0.22)]; x.fillStyle = ["#fff6d8", "#f2b0a0", "#ffe07a"][i % 3]; x.fillRect(a, b, 2, 1); x.fillStyle = "#3f7a40"; x.fillRect(a, b + 1, 1, 2); }
    }), 0, 0);
    const u = Math.max(0, 1 - t / 420);
    hero(ctx, g, w * 0.42 + Math.sin((0.42 + u * 0.4) * 4.4) * w * 0.12, h * (0.76 + u * 0.16), "walk", "up", (t * 1000) / 60);
  }
}

function carried(view, cut) {
  const { ctx, w, h } = view;
  const t = cut.age;
  if (own("carried", view, cut)) return;
  ctx.drawImage(still("carried", w, h, (x) => {
    bands(x, w, h, ["#0e1030", "#151a44", "#1d2758", "#2a3a70", "#3c5486"], h * 0.8);
    for (let i = 0; i < 90; i += 1) { x.fillStyle = i % 5 ? "#8fa0d8" : "#fff6d8"; x.fillRect(Math.floor(grain(i, 1) * w), Math.floor(grain(i, 2) * h * 0.6), 1, 1); }
    disc(x, w * 0.76, h * 0.2, 12, "#fff4cc"); disc(x, w * 0.76 - 5, h * 0.2 - 2, 11, "#171d48");
    hill(x, w, h, h * 0.76, h * 0.03, 4, ["#141c3c", "#1b2750", "#263868"]);
  }), 0, 0);
  // Slow, polite and much too big, going past a very small house.
  const step = Math.sin(t / 24);
  const x = -w * 0.25 + (t / cut.long) * w * 1.2;
  const y = h * 0.52 + Math.abs(step) * 3;
  const r = Math.min(w, h) * 0.34;
  const c = ["#0d1430", "#1c2a4c", "#2c4466"];
  ctx.fillStyle = c[0];
  for (const [a, k] of [[-0.55, 1], [0.5, -1]]) { const lift = Math.max(0, step * k) * 6; ctx.fillRect(Math.round(x + a * r - 9), Math.round(y + r * 0.3), 18, Math.round(r * 0.55 - lift)); disc(ctx, x + a * r, y + r * 0.86 - lift, 13, c[0], 0.5); }
  pondman(ctx, x, y, r, c, 0);
  // His face, long and plain, and two tiny eyes. In front of him, very carefully, you.
  disc(ctx, x + r * 0.86, y + r * 0.12, r * 0.3, c[1], 1.15);
  ctx.fillStyle = "#cfe0ff"; ctx.fillRect(Math.round(x + r * 0.86), Math.round(y + r * 0.05), 2, 2); ctx.fillRect(Math.round(x + r * 1.0), Math.round(y + r * 0.05), 2, 2);
  ctx.fillStyle = "#e0b04a"; ctx.fillRect(Math.round(x + r * 0.62), Math.round(y + r * 0.42), 5, 6);
  disc(ctx, x + r * 1.12, y + r * 0.5, 11, c[2], 0.45);
  ctx.fillStyle = "#f3d089"; ctx.fillRect(Math.round(x + r * 1.02), Math.round(y + r * 0.4), 4, 3);
  ctx.fillStyle = "#d9594c"; ctx.fillRect(Math.round(x + r * 1.06), Math.round(y + r * 0.4), 9, 3);
}

function torch(view, cut, g) {
  const { ctx, w, h } = view;
  const t = cut.age;
  if (own("torch", view, cut)) return;
  const u = Math.min(1, t / 70);
  ctx.fillStyle = "#0c1230"; ctx.fillRect(0, 0, w, h);
  const [cx, cy] = [Math.round(w / 2), Math.round(h * 0.44)];
  const flick = Math.sin(t / 5) * 2;
  const rings = [["#12205a", 1.5], ["#1c3a78", 1.16], ["#6a4a78", 0.86], ["#c46a58", 0.6], ["#f2a35c", 0.38], ["#ffd98a", 0.2]];
  for (const [c, k] of rings) disc(ctx, cx, cy, Math.min(w, h) * 0.52 * k * u + flick, c);
  ctx.fillStyle = "#0c1230";
  for (let i = 0; i < w; i += 7) { const n = 10 + grain(i, 3) * h * 0.16 + Math.abs(i - cx) * 0.16; ctx.fillRect(i, 0, 7, Math.round(n)); ctx.fillRect(i, h - Math.round(n * 0.7), 7, h); }
  // You, held up large, in the light of it.
  const c = still("torchhero", 60, 60, () => {});
  const x = c.getContext("2d");
  x.clearRect(0, 0, 60, 60);
  hero(x, g, 30, 48, "stand", "down", 0, { gear: ["torch"] });
  const z = Math.max(2, Math.floor(h / 95));
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(c, cx - 30 * z, Math.round(cy - 26 * z + Math.max(0, 20 - t) * 1.5), 60 * z, 60 * z);
  for (let i = 0; i < 26; i += 1) { const a = (t * (0.5 + grain(i, 1)) + i * 31) % 120; ctx.fillStyle = i % 2 ? "#ffd35c" : "#ff9a4a"; ctx.fillRect(Math.round(cx + (grain(i, 2) - 0.5) * 90 + Math.sin(a / 9 + i) * 5), Math.round(cy - a * 0.9 + 20), 1 + (i % 2), 1 + (i % 2)); }
}

function sundown(view, cut, g) {
  const { ctx, w, h } = view;
  const t = cut.age;
  if (own("sundown", view, cut)) return;
  const low = Math.round(h * 0.62);
  ctx.drawImage(still("sundown", w, h, (x) => {
    bands(x, w, h, ["#4a3a78", "#7c4c86", "#b8607e", "#e88468", "#f7b06a", "#ffd98c"], low + 10);
    disc(x, w * 0.66, low - 8, Math.min(w, h) * 0.11, "#fff0b8");
    cloud(x, w * 0.2, h * 0.26, Math.min(w, h) * 0.08, ["#8a4c80", "#c06a82", "#f0a088"]);
    tower(x, Math.round(w * 0.4), low + 2, Math.round(h * 0.2), "#6a4270", false);
    hill(x, w, h, low, h * 0.03, 3, ["#5c3a68", "#6e4670", "#a0607a"]);
    hill(x, w, h, low + h * 0.1, h * 0.04, 7, ["#3c2c54", "#4c385e", "#7c4c6c"]);
  }), 0, 0);
  pondman(ctx, w * 0.87, low + h * 0.12, Math.min(w, h) * 0.17, ["#2c2446", "#3c3054", "#5c4464"], Math.round(Math.sin(t / 90)));
  ctx.drawImage(still("sundown2", w, h, (x) => hill(x, w, h, low + h * 0.2, h * 0.03, 11, ["#241c3c", "#2e2446", "#4c3854"])), 0, 0);
  hero(ctx, g, w * 0.34 + t * 0.05, low + h * 0.21, "walk", "right", (t * 1000) / 60, { gear: g.run && g.run.torch ? ["torch"] : [] });
}

// Words over a picture are ui.js's. Out of the dark and back into it is here.
const framed = (fn) => (view, cut, g) => { view.ctx.setTransform(1, 0, 0, 1, 0, 0); view.ctx.imageSmoothingEnabled = false; fn(view, cut, g); view.fade(g.fade || 0); };
export const CUTS = Object.fromEntries(Object.entries({ road, carried, torch, sundown }).map(([k, f]) => [k, framed(f)]));
