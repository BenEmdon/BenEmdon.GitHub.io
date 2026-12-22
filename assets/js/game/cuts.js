/*
  The Long Road to Dawnspire: the pictures that get the whole screen.

  Each is painted once at the size of the window, with the few things
  that move drawn over it. When the art has a backdrop of the same name
  (Look.backs.road and so on) that's used instead.
*/

import { Look } from "./look.js?v=k3";

const grain = (x, y, s = 1) => { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const wave = (x, s) => Math.sin(x / 47 + s) * 0.5 + Math.sin(x / 19 + s * 2.3) * 0.2 + Math.sin(x / 83 + s * 0.7) * 0.6;
const kept = new Map();
function still(id, w, h, fn) {
  const k = `${id}${w}x${h}`;
  if (!kept.has(k)) { if (kept.size > 40) kept.clear(); const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); fn(x, w, h); kept.set(k, c); }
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

// Moss, in clumps, over something round: lit from the top left, darker
// underneath, ragged at the edge. Painted once for each size and colour.
const mix = (a, b, u) => { const n = (c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16)); const [p, q] = [n(a), n(b)]; return `#${p.map((v, k) => Math.round(v + (q[k] - v) * u).toString(16).padStart(2, "0")).join("")}`; };
function moss(r, sq, cols, seed = 1) {
  const R = Math.max(3, Math.round(r));
  const H = Math.ceil(R * sq);
  const k = `moss${R}.${sq}.${cols.join("")}.${seed}`;
  const [W, D] = [R * 2 + 9, H * 2 + 9];
  return still(k, W, D, (x) => {
    const [dark, mid, light] = cols;
    const tones = [mix(dark, "#000018", 0.28), dark, mix(dark, mid, 0.55), mid, mix(mid, light, 0.5), light, mix(light, "#fff8d8", 0.35)];
    const g = Math.max(3, R / 11); // how big a clump is
    const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    for (let j = -H - 4; j <= H + 4; j += 1) for (let i = -R - 4; i <= R + 4; i += 1) {
      // The nearest clump, and where on it we are.
      let best = 9;
      let from = 0;
      const [a, b] = [Math.floor(i / g), Math.floor(j / (g * 0.8))];
      for (let q = -1; q <= 1; q += 1) for (let m = -1; m <= 1; m += 1) {
        const [cx, cy] = [(a + m + 0.2 + grain(a + m, b + q, seed) * 0.6) * g, (b + q + 0.2 + grain(a + m, b + q, seed + 1) * 0.6) * g * 0.8];
        const d = Math.hypot(i - cx, (j - cy) * 1.25) / g;
        if (d < best) { best = d; from = (cx - i) / g * 0.5 + (cy - j) / g * 0.9; }
      }
      const edge = Math.hypot(i / R, j / H) + (best - 0.45) * (3.2 / Math.max(8, R));
      if (edge > 1) continue;
      const up = -(i / R) * 0.5 - (j / H) * 0.95;
      let v = 2.7 + up * 2.5 + from * 1.5 - (best > 0.62 ? 0.9 : 0);
      if (edge > 1 - 1.7 / R) v = 0;
      const n = Math.max(0, Math.min(6, Math.floor(v + (B[((j & 3) << 2) | (i & 3)] - 7.5) / 26)));
      x.fillStyle = tones[n];
      x.fillRect(i + R + 4, j + H + 4, 1, 1);
    }
  });
}
const put = (x, c, cx, cy) => x.drawImage(c, Math.round(cx - c.width / 2), Math.round(cy - c.height / 2));

// Him: a hill with one crooked tree on it. Mostly you'd never look twice.
function pondman(x, cx, cy, r, cols, breath = 0) {
  const [a, b] = [Math.round(cx + r * 0.2), Math.round(cy - r * 0.56 - breath)];
  const z = Math.max(1, r / 60);
  const box = (c, i, j, w, h) => { x.fillStyle = c; x.fillRect(Math.round(a + i * z), Math.round(b + j * z), Math.max(1, Math.round(w * z)), Math.max(1, Math.round(h * z))); };
  box("#3a2a28", 0, -11, 3, 15); box("#6a4a38", 0, -11, 1, 13); box("#3a2a28", 2, -17, 2, 8); box("#3a2a28", -4, -9, 5, 1); box("#3a2a28", -5, -12, 1, 4);
  put(x, moss(9 * z, 0.78, cols, 7), a + 5 * z, b - 21 * z); put(x, moss(5 * z, 0.8, cols, 9), a - 5 * z, b - 14 * z);
  put(x, moss(r, 0.62, cols, 3), cx, cy - breath * 0.5);
}

const hero = (ctx, g, x, y, act, dir, t, more = {}) => { const r = g.run || {}; Look.draw(ctx, `map/hero-${r.who === "him" ? "him" : "her"}`, x, y, { act, dir, t, gear: [...(r.wear || []), ...(more.gear || [])], neck: r.neck }); };
const own = (id, view, cut) => { const f = Look.backs && Look.backs[id]; if (!f) return false; f(view.ctx, (cut.age * 1000) / 60, { w: view.w, h: view.h, floor: Math.round(view.h * 0.7) }); return true; };

// The long road, at first light. The title, and the picture you leave home on.
function road(view, cut, g) {
  const { ctx, w, h } = view;
  const t = cut.age;
  const u = Math.min(1, t / 330); // up the road from the bottom of the picture, getting nowhere fast
  Look.title(ctx, (t * 1000) / 60, { w, h, logo: t > 80, at: -0.2 + u * 0.94, hero: (c, x, y) => hero(c, g, x, y, u < 1 ? "walk" : "stand", "up", (t * 1000) / 60) });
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
  for (const [a, k] of [[-0.55, 1], [0.5, -1]]) { const lift = Math.max(0, step * k) * 6; ctx.fillRect(Math.round(x + a * r - 9), Math.round(y + r * 0.3), 18, Math.round(r * 0.55 - lift)); put(ctx, moss(r * 0.2, 0.5, c, 4), x + a * r, y + r * 0.86 - lift); }
  pondman(ctx, x, y, r, c, 0);
  // His face, long and plain, and two tiny eyes. In front of him, very carefully, you.
  put(ctx, moss(r * 0.3, 1.12, [c[0], c[1], mix(c[1], c[2], 0.45)], 5), x + r * 0.86, y + r * 0.12);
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

// Him on his feet. s is how far through a step he is, from -1 to 1.
function walking(ctx, x, y, r, c, s, face = 1) {
  ctx.fillStyle = c[0];
  for (const [a, k] of [[-0.55, 1], [0.5, -1]]) { const lift = Math.max(0, s * k) * r * 0.07; ctx.fillRect(Math.round(x + a * r - r * 0.13), Math.round(y + r * 0.3), Math.round(r * 0.26), Math.round(r * 0.55 - lift)); put(ctx, moss(r * 0.2, 0.5, c, 4), x + a * r, y + r * 0.86 - lift); }
  pondman(ctx, x, y, r, c, 0);
  if (!face) return;
  put(ctx, moss(r * 0.28, 1.12, [c[0], c[1], mix(c[1], c[2], 0.45)], 5), x + r * 0.86 * face, y + r * 0.12);
  const e = Math.max(1, Math.round(r / 44));
  ctx.fillStyle = "#cfe0ff"; ctx.fillRect(Math.round(x + r * 0.82 * face), Math.round(y + r * 0.05), e, e); ctx.fillRect(Math.round(x + r * 0.98 * face), Math.round(y + r * 0.05), e, e);
  ctx.fillStyle = "#e0b04a"; ctx.fillRect(Math.round(x + r * 0.62 * face), Math.round(y + r * 0.42), Math.max(2, Math.round(r * 0.09)), Math.max(3, Math.round(r * 0.11)));
}

// You light the lamp. The hills go gold, one after another, all the way
// home. Then one of them stands up.
function stands(view, cut) {
  if (own("stands", view, cut)) return;
  const { ctx, w, h } = view;
  const t = cut.age;
  const m = Math.min(w, h);
  const DARK = [["#1c2450", "#222c5c", "#2c3a70"], ["#182046", "#1e2852", "#283464"], ["#141a3a", "#1a2246", "#222e58"], ["#0f142e", "#141a38", "#1c2648"]];
  const GOLD = [["#7c5c88", "#a87890", "#f0c890"], ["#5c4c7c", "#8c6484", "#f4c07c"], ["#443c6c", "#6c5078", "#eeb068"], ["#302c54", "#4c3c64", "#d89858"]];
  const at = [0.46, 0.54, 0.63, 0.74];
  ctx.drawImage(still("stands", w, h, (x) => {
    bands(x, w, h, ["#0c0f2c", "#121840", "#1c2454", "#30306a", "#544078"], h * 0.56);
    for (let i = 0; i < 110; i += 1) { x.fillStyle = i % 5 ? "#8fa0d8" : "#fff6d8"; x.fillRect(Math.floor(grain(i, 1) * w), Math.floor(grain(i, 2) * h * 0.44), 1, 1); }
  }), 0, 0);
  const rise = Math.max(0, Math.min(1, (t - 215) / 130));
  const up = rise * rise * (3 - 2 * rise);
  at.forEach((y, i) => {
    const lit = Math.max(0, Math.min(1, (t - 50 - (3 - i) * 32) / 22));
    // He's the third one along. He always was.
    if (i === 2) {
      const r = m * 0.23;
      const c = lit > 0.5 ? GOLD[2] : DARK[2];
      const [px, py] = [w * 0.62, h * (at[2] + 0.035) - up * r * 0.72];
      if (rise > 0) walking(ctx, px, py, r, c, 0, rise > 0.7 ? -1 : 0); else pondman(ctx, px, py, r, c, 0);
      if (rise > 0 && rise < 1) for (let k = 0; k < 14; k += 1) { ctx.fillStyle = c[2]; ctx.fillRect(Math.round(px + (grain(k, 5) - 0.5) * r * 2), Math.round(py + r * 0.4 + ((t * 2 + k * 17) % 40)), 2, 2); }
    }
    ctx.drawImage(still(`stands-d${i}`, w, h, (x) => hill(x, w, h, h * y, h * 0.03, i * 3 + 2, DARK[i])), 0, 0);
    if (lit > 0) { ctx.save(); ctx.beginPath(); ctx.arc(w * 0.2, h * 0.38, lit * Math.hypot(w, h), 0, 7); ctx.clip(); ctx.drawImage(still(`stands-g${i}`, w, h, (x) => hill(x, w, h, h * y, h * 0.03, i * 3 + 2, GOLD[i])), 0, 0); ctx.restore(); }
  });
  const glow = Math.min(1, t / 40);
  const [cx, base] = [Math.round(w * 0.2), Math.round(h * 0.86)];
  const top = base - Math.round(h * 0.48);
  ctx.globalAlpha = 0.16;
  for (const k of [1.5, 1, 0.6]) disc(ctx, cx, top, m * 0.42 * k * glow + Math.sin(t / 9), "#ffe9a0");
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#1a1636"; ctx.fillRect(cx - 9, top + 10, 19, base - top); ctx.fillRect(cx - 14, top + 6, 29, 6); ctx.fillRect(cx - 11, top - 16, 23, 4); ctx.fillRect(cx - 2, top - 26, 5, 12); ctx.fillRect(0, base - 6, w, h);
  ctx.fillStyle = t > 6 ? "#fff6cc" : "#2a2450"; ctx.fillRect(cx - 8, top - 12, 17, 18);
  ctx.fillStyle = "#1a1636"; ctx.fillRect(cx - 3, top - 12, 1, 18); ctx.fillRect(cx + 3, top - 12, 1, 18);
}

const CAST = ["queen", "pip", "baker", "guard", "osk", "smith"];

// Sun up. He's gone round once and lain down, and he fits.
function asleep(view, cut, g) {
  if (own("asleep", view, cut)) return;
  const { ctx, w, h } = view;
  const t = cut.age;
  const ms = (t * 1000) / 60;
  const m = Math.min(w, h * 0.7);
  const low = Math.round(h * 0.66);
  ctx.drawImage(still("asleep", w, h, (x) => {
    bands(x, w, h, ["#5c86c8", "#7ca8d8", "#a8c8e0", "#dcd8d0", "#f8d8a8", "#fce4a8"], low + 8);
    disc(x, w * 0.8, low - h * 0.05, m * 0.1, "#fffbe0");
    cloud(x, w * 0.18, h * 0.22, m * 0.1, ["#c8d0e8", "#e8e8f0", "#fffaf0"]);
    cloud(x, w * 0.86, h * 0.3, m * 0.07, ["#d8d0e0", "#f0e8ec", "#fffaf0"]);
    hill(x, w, h, low, h * 0.02, 3, ["#7ca08c", "#94b894", "#d4dc9c"]);
    const cx = Math.round(w / 2);
    const top = Math.round(low - h * 0.4);
    // The tower, at last with something round the bottom of it.
    x.fillStyle = "#5c4c74"; x.fillRect(cx - 17, top + 12, 34, low - top + 20);
    x.fillStyle = "#7c6890"; x.fillRect(cx - 15, top + 12, 24, low - top + 20);
    x.fillStyle = "#a08cac"; x.fillRect(cx - 14, top + 12, 7, low - top + 20);
    x.fillStyle = "#5c4c74"; for (let y = top + 26; y < low; y += 13) { x.fillRect(cx - 9 + ((y * 5) % 11), y, 6, 1); x.fillRect(cx + 1, y + 6, 5, 1); }
    x.fillStyle = "#3c3054"; for (let y = top + 34; y < low; y += 34) x.fillRect(cx - 3, y, 5, 9);
    x.fillStyle = "#5c4c74"; x.fillRect(cx - 24, top + 4, 48, 9); x.fillStyle = "#a08cac"; x.fillRect(cx - 24, top + 4, 48, 2);
    x.fillStyle = "#fff6cc"; x.fillRect(cx - 13, top - 18, 26, 22); x.fillStyle = "#5c4c74"; for (const q of [-14, -5, 4, 13]) x.fillRect(cx + q, top - 18, 2, 22);
    for (let i = 0; i < 14; i += 1) { x.fillStyle = i < 3 ? "#e07868" : "#c0504c"; x.fillRect(cx - 18 + i, top - 19 - i, 36 - i * 2, 1); }
  }), 0, 0);
  // Every town you lit, on its own bit of hill, with the windows still on.
  (g.run ? g.run.lamps : []).forEach((id, i) => {
    const [hx, hy] = [Math.round(w * [0.12, 0.88, 0.3, 0.68][i % 4]), low + 3 + (i % 2) * 6];
    for (const [dx, c] of [[-9, "#c0705c"], [0, "#5c84a8"], [9, "#d0a050"]]) { ctx.fillStyle = "#5c4c5c"; ctx.fillRect(hx + dx - 4, hy - 6, 8, 7); ctx.fillStyle = "#f0dcb8"; ctx.fillRect(hx + dx - 3, hy - 5, 6, 5); ctx.fillStyle = c; for (let k = 0; k < 4; k += 1) ctx.fillRect(hx + dx - 5 + k, hy - 6 - k, 10 - k * 2, 1); ctx.fillStyle = "#ffb84a"; ctx.fillRect(hx + dx - 1, hy - 3, 2, 3); }
    ctx.fillStyle = "#4a4458"; ctx.fillRect(hx + 15, hy - 9, 1, 10); ctx.fillStyle = "#fff1b0"; ctx.fillRect(hx + 14, hy - 11, 3, 3);
  });
  const breath = Math.sin(t / 80) * 1.4;
  for (let i = 0; i < 70; i += 1) { const [gx, gy] = [Math.floor(grain(i, 11) * w), Math.floor(low + h * 0.06 + grain(i, 12) * h * 0.3)]; ctx.fillStyle = i % 4 ? "#7ca080" : ["#fff6e8", "#f4c8d0", "#f8e08c"][i % 3]; ctx.fillRect(gx, gy, i % 4 ? 1 : 2, i % 4 ? 3 : 2); if (i % 4) ctx.fillRect(gx + 2, gy + 1, 1, 2); }
  const G = ["#3f6a4c", "#5c8c54", "#9cc068"];
  const [x, y, r] = [w / 2, low + h * 0.1, m * 0.44];
  ctx.fillStyle = "rgba(40,70,60,.3)"; for (let j = -5; j <= 5; j += 1) ctx.fillRect(Math.round(x - r * 1.04 * Math.sqrt(1 - (j / 6) ** 2)), Math.round(y + r * 0.42 + j), Math.round(r * 2.2 * Math.sqrt(1 - (j / 6) ** 2)), 1);
  put(ctx, moss(r, 0.44, G, 3), x, y - breath);
  // His head on his feet, eyes shut, and the tree at last the right way up.
  put(ctx, moss(r * 0.12, 0.6, G, 8), x + r * 0.52, y + r * 0.42); put(ctx, moss(r * 0.26, 0.84, G, 5), x + r * 0.78, y + r * 0.2);
  // The bell, off for the night.
  ctx.fillStyle = "#7a5420"; ctx.fillRect(Math.round(x + r * 0.5), Math.round(y + r * 0.3), 7, 7); ctx.fillStyle = "#f0c050"; ctx.fillRect(Math.round(x + r * 0.5) + 1, Math.round(y + r * 0.3) + 1, 4, 4);
  ctx.fillStyle = "#162a24"; for (const q of [0.66, 0.86]) { const [ex, ey] = [Math.round(x + r * q), Math.round(y + r * 0.18)]; ctx.fillRect(ex, ey, 7, 2); ctx.fillRect(ex - 1, ey - 1, 1, 2); ctx.fillRect(ex + 7, ey - 1, 1, 2); }
  const [a, b] = [Math.round(x - r * 0.62), Math.round(y - r * 0.24 - breath)];
  ctx.fillStyle = "#5c4030"; ctx.fillRect(a, b - 14, 3, 16); ctx.fillRect(a + 2, b - 20, 2, 7); put(ctx, moss(11, 0.8, G, 7), a + 4, b - 26); put(ctx, moss(6, 0.8, G, 9), a - 7, b - 17);
  // Breakfast.
  const seats = [[-0.42, 0.08], [-0.24, -0.02], [0.02, 0.12], [0.2, 0], [0.4, 0.06], [-0.1, 0.22]];
  CAST.forEach((who, i) => { const n = t - 90 - i * 26; if (n < 0) return; const [sx, sy] = seats[i]; Look.draw(ctx, `map/${who}`, Math.round(x + sx * r), Math.round(y + sy * r * 0.8 - breath * 0.6 - Math.max(0, 12 - n)), { act: n < 40 ? "cheer" : "sit", dir: i % 2 ? "left" : "right", t: ms }); });
  Look.draw(ctx, "map/becalyn", Math.round(x + r * 0.56), Math.round(y - r * 0.02 - breath * 0.6), { act: "stand", dir: "right", t: ms });
  hero(ctx, g, Math.round(x + r * 0.42), Math.round(y - r * 0.1 - breath * 0.6), "stand", "right", ms);
  if (t > 330) Look.draw(ctx, "map/goose", Math.round(Math.min(w * 0.2, (t - 330) * 0.4 - 10)), Math.round(low + h * 0.27), { act: t < 330 + w * 0.5 ? "walk" : "stand", dir: "right", t: ms });
}

// He goes. Everybody cheers, except Becalyn.
function driven(view, cut, g) {
  if (own("driven", view, cut)) return;
  const { ctx, w, h } = view;
  const t = cut.age;
  const ms = (t * 1000) / 60;
  const m = Math.min(w, h * 0.7);
  const low = Math.round(h * 0.6);
  ctx.drawImage(still("driven", w, h, (x) => {
    bands(x, w, h, ["#3c3c74", "#5c4c88", "#8c6498", "#c8848c", "#f0b088", "#fcd89c"], low + 8);
    cloud(x, w * 0.24, h * 0.2, m * 0.08, ["#5c4c80", "#8c6890", "#c890a0"]);
    hill(x, w, h, low, h * 0.02, 3, ["#5c5078", "#74608c", "#c88c94"]);
    hill(x, w, h, low + h * 0.05, h * 0.03, 8, ["#443c64", "#584c74", "#94687c"]);
  }), 0, 0);
  const u = Math.min(1, t / cut.long);
  const r = m * (0.2 - u * 0.13);
  walking(ctx, w * (0.62 + u * 0.12), low + h * 0.03 - r * 0.62 + Math.abs(Math.sin(t / 26)) * 2, r, ["#3c3860", "#544c74", "#8c6c84"], Math.sin(t / 26), 1);
  const near = still("driven2", w, h, (x) => {
    hill(x, w, h, low + h * 0.13, h * 0.02, 14, ["#302c50", "#403860", "#6c5070"]);
    const y = Math.round(h * 0.84);
    x.fillStyle = "#241f3e"; x.fillRect(0, y, w, h); x.fillStyle = "#544870"; x.fillRect(0, y, w, 3);
    for (let i = 0; i < w; i += 22) { x.fillStyle = "#241f3e"; x.fillRect(i, y - 11, 13, 12); x.fillStyle = "#544870"; x.fillRect(i, y - 11, 13, 2); }
    x.fillStyle = "#3a3258"; for (let i = 0; i < w; i += 19) x.fillRect(i, y + 14, 12, 1);
  });
  ctx.drawImage(near, 0, 0);
  const y = Math.round(h * 0.84) + 16;
  const n = Math.min(CAST.length, Math.floor((w - 60) / 24));
  CAST.slice(0, n).forEach((who, i) => Look.draw(ctx, `map/${who}`, Math.round(w * 0.1 + i * 24), y + (i % 2) * 5, { act: t < 420 && (t + i * 13) % 90 < 60 ? "cheer" : "stand", dir: "up", t: ms + i * 90 }));
  Look.draw(ctx, "map/becalyn", Math.round(w * 0.86), y, { act: "stand", dir: "up", t: 0 });
  hero(ctx, g, Math.round(w * 0.86 - (t > 380 ? 18 : 34)), y + 3, "stand", t > 380 ? "right" : "up", ms);
}

// The title: the same road, with somebody stood at the bottom of it.
export function TITLE(view, g) {
  const { ctx, w, h } = view;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  const past = g.past || {};
  Look.title(ctx, (g.tick * 1000) / 60, { w, h, logo: true, hero: (c, x, y) => Look.draw(c, `map/hero-${past.who === "him" ? "him" : "her"}`, x, y, { act: "stand", dir: "up", t: 0, neck: past.neck }) });
  // The buttons sit under the name, wherever that landed.
  const p = Look.titlePlan(w, h), key = `${w}x${h}`;
  if (g.ui && g.ui.root && g.ui.titledAt !== key + g.ui.scale) { g.ui.titledAt = key + g.ui.scale; g.ui.root.style.setProperty("--tx", `${p.logo[0] * g.ui.scale}px`); g.ui.root.style.setProperty("--ty", `${(p.logo[1] + 50) * g.ui.scale}px`); }
  view.fade(g.fade || 0);
}

// Words over a picture are ui.js's. Out of the dark and back into it is here.
const framed = (fn) => (view, cut, g) => { view.ctx.setTransform(1, 0, 0, 1, 0, 0); view.ctx.imageSmoothingEnabled = false; fn(view, cut, g); view.fade(g.fade || 0); };
export const CUTS = Object.fromEntries(Object.entries({ road, carried, torch, sundown, stands, asleep, driven }).map(([k, f]) => [k, framed(f)]));
