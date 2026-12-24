/*
  The Long Road to Dawnspire: the pictures that get the whole screen.

  Each is painted once at the size of the window, with the few things
  that move drawn over it.
*/

import { shade } from "./shadow.js?v=k3";
import { Look } from "./look.js?v=k3";
import * as Drawn from "./comic.js?v=k3";
import { Sheet, bayer, flowers, grain, heap, heapcloud, hill, house, lawn, meadow, more, roof, sky, slot, stone, swell, tree } from "./places.js?v=k3";

const kept = new Map();
function still(id, w, h, fn) {
  const k = `${id}${w}x${h}`;
  if (!kept.has(k)) { if (kept.size > 40) kept.clear(); const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); fn(x, w, h); kept.set(k, c); }
  return kept.get(k);
}
const hero = (ctx, g, x, y, act, dir, t, more = {}) => { const r = g.run || {}; Look.draw(ctx, `map/hero-${r.who === "him" ? "him" : "her"}`, x, y, { act, dir, t, gear: [...(r.wear || []), ...(more.gear || [])], neck: r.neck }); };

// The long road, at first light. The title, and the picture you leave home on.
function road(view, cut, g) {
  const { ctx, w, h } = view;
  const t = cut.age;
  const u = Math.min(1, t / 330); // up the road from the bottom of the picture, getting nowhere fast
  Look.title(ctx, (t * 1000) / 60, { w, h, logo: t > 80, at: -0.2 + u * 0.94, hero: (c, x, y) => hero(c, g, x, y, u < 1 ? "walk" : "stand", "up", (t * 1000) / 60) });
}

/* ---------- the pictures ---------- */

// All of them are made the way the places are (places.js): one size of dot,
// the checker where two colours meet, and nothing see-through.
more({
  N1: "#0c1236", N2: "#141d4c", N3: "#1e2c66", N4: "#2c4284", N5: "#40609c", // a clear night
  D1: "#4a3f86", D2: "#7a4f94", D3: "#b8668c", D4: "#e88a78", D5: "#f8b878", D6: "#ffdf9c", // the end of a day
  M1: "#6ea4d8", M2: "#9cc6e6", M3: "#d0dfe4", M4: "#f6dfb8", M5: "#ffefc4", // first thing in the morning
  L1: "#3a5a78", L2: "#2a4468", L3: "#1e3256", L4: "#142444", // grass in the dark
  E1: "#b87a78", E2: "#8c5c78", E3: "#644670", E4: "#443460", E5: "#2c2448", // grass at sundown
  G1: "#ffe08c", G2: "#e8b060", G3: "#b87c5c", G4: "#7c5464", // grass with the lamp on it
});
const LEAF = [..."fedcba"], NIGHT = ["L4", "L4", "L3", "L3", "L2", "L1"], DUSK = ["E5", "E5", "E4", "E3", "E2", "E1"];
const paint = (id, w, h, fn) => still(id, w, h, (x) => { const s = new Sheet(w, h); fn(s); x.drawImage(s.canvas(), 0, 0); });
const stars = (s, to, seed = 1) => { for (let i = 0; i < (s.w * to) / 420; i += 1) { const [x, y] = [Math.floor(grain(i, 1, seed) * s.w), Math.floor(grain(i, 2, seed) ** 1.3 * to)]; s.set(x, y, i % 4 ? "N5" : "E"); if (i % 19 === 0) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) s.set(x + a, y + b, "N5"); } };
const moon = (s, x, y, r) => { for (let b = -r; b <= r; b += 1) for (let a = -r; a <= r; a += 1) if (a * a + b * b <= r * r && (a + r * 0.55) ** 2 + (b + r * 0.2) ** 2 > r * r * 0.9) s.set(Math.round(x + a), Math.round(y + b), "E"); };
// Ground that falls away: a light line along the top, then darker.
const ground = (s, top, tones, deep = 60, to = s.h) => { for (let x = 0; x < s.w; x += 1) { const y0 = Math.round(top(x)); for (let y = y0; y < to; y += 1) if (y === y0) s.set(x, y, tones[0]); else s.tone(x, y, Math.min(0.99, 0.12 + (y - y0) / deep + (swell(x, y * 2.2, 40) - 0.5) * 0.3), tones, 1); } };
// A line of round bushes.
const bushes = (s, y, tones, seed = 6, r = 8, dip = () => 0) => { const T = heap(s.w, s.h, (x, q) => (q > y - 9 - Math.sin(x / 26 + seed) * 3 + dip(x) && q < y + 4 ? 1 : 0), { r, seed, lift: (x, q) => (y - 3 - q) * 0.026 }); for (let i = 0; i < T.length; i += 1) if (T[i] >= 0) s.set(i % s.w, Math.floor(i / s.w), tones[T[i]]); };
const tuftsOf = (s, n, y0, y1, seed, a, b) => { for (let i = 0; i < n; i += 1) { const [x, y] = [Math.floor(grain(i, 1, seed) * s.w), Math.floor(y0 + grain(i, 2, seed) * (y1 - y0))]; for (const [p, q, c] of [[-2, -2, a], [-1, -1, b], [0, -3, a], [0, -2, b], [0, -1, b], [2, -2, a], [1, -1, b]]) s.set(x + p, y + q, c); } };
// The tower at Dawnspire, from outside. tones: stone, roof, line, and what's in the lamp room.
function spire(s, cx, top, foot, { st = "uvwx", rf = "Ayz", lamp = "N", line = "v", wide = 13 } = {}) {
  const k = wide / 13, w = wide * 2;
  stone(s, cx - wide, top + 20, w, foot - top - 20, true, st); stone(s, cx - wide - 4, top + 16, w + 8, 8, true, st);
  s.rect(cx - wide + 2, top + 2, w - 4, 13, lamp); for (let q = 0; q <= 3; q += 1) s.rect(Math.round(cx - wide + 2 + (q * (w - 5)) / 3), top + 2, 1, 13, line); s.rect(cx - wide, top + 13, w, 2, st[0]);
  roof(s, cx - wide - 3, top - Math.round(17 * k), w + 6, Math.round(17 * k) + 2, rf);
  for (let y = top + 34, i = 0; y < foot - 26; y += 22, i += 1) slot(s, cx - 1 + (i % 2 ? 3 : -3), y, lamp !== "N");
}
const walker = (ctx, set, x, y, ms, fast = 1) => Look.draw(ctx, `scene/pond-${set}`, x, y, { act: "idle", t: ms * fast });
const tall = (ctx, g, x, y, act, ms, more = {}) => Look.draw(ctx, `wee/hero-${g.run && g.run.who === "him" ? "him" : "her"}`, x, y, { act, t: ms, neck: g.run && g.run.neck, ...more });
const ease = (u) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };

// Her letter, folded into a bird. You, at last, from head to toe, and the tower with its light out.
const PAPER = [".......k.........", "......kwk........", "......kwwk.......", ".....kwwwk....kk.", ".....kwwwlk..kwwk", "kk...kwwwlk.kwkk.", "kwkk.kwwllkkwk...", ".kwwkkwwllkwlk...", "..kwwwwlllwwlk...", "...klwwwwwwlk....", "....kkllllkk.....", "......kkkk......."];
const INKS = { w: "#fffbf0", l: "#cdd2ea", k: "#2a2440" };
function letter(view, cut, g) {
  const { ctx, w, h } = view, t = cut.age, ms = (t * 1000) / 60, her = !(g.run && g.run.who === "him");
  Look.title(ctx, ms, { w, h, logo: false });
  // On a phone you stand clear of the words. Wide, there's room beside the road.
  const x = Math.round(w < 260 ? w * 0.34 : w * 0.4), y = Math.round(h * (h > 250 ? 0.83 : 0.97));
  for (let j = -4; j <= 4; j += 1) { const q = Math.round(33 * Math.sqrt(1 - (j / 4.6) ** 2)); ctx.fillStyle = "#2b5c46"; for (let i = -q; i < q; i += 1) if ((i + j) & 1 || Math.abs(j) < 2) ctx.fillRect(x + i, y - 3 + j, 1, 1); }
  Look.draw(ctx, `fight/hero-${her ? "her" : "him"}`, x, y, { act: t < 70 ? "surprised" : t > cut.long * 0.6 ? "glad" : "idle", t: ms, flip: true, neck: g.run && g.run.neck });
  const [a, b] = her ? [x + 28, y - 112] : [x - 14, y - 133], hop = t < 60 ? Math.round((1 - ease(t / 60)) * -46) : Math.floor(t / 30) % 5 === 0 ? -1 : 0, off = t < 60 ? Math.round((1 - ease(t / 60)) * 60) : 0;
  PAPER.forEach((r, j) => [...r].forEach((c, i) => { if (INKS[c]) { ctx.fillStyle = INKS[c]; ctx.fillRect(a + i + off, b + j + hop, 1, 1); } }));
}

// Something picks you up. Slow, polite and much too big, going home past the hedges with you on his back.
function carried(view, cut, g) {
  const { ctx, w, h } = view, t = cut.age, ms = (t * 1000) / 60, low = Math.round(h * 0.7);
  ctx.drawImage(paint("carried", w, h, (s) => {
    sky(s, low, ["N1", "N2", "N3", "N4", "N5"]); stars(s, low * 0.7); moon(s, w * 0.76, h * 0.17, 13);
    hill(s, (x) => low - 26 - Math.sin(x / 40) * 8 - Math.sin(x / 17) * 2, low + 8, ["L1", "L2", "L3"], 30);
    const hx = Math.round(w * 0.2); house(s, hx, low - 16, 19, 11, true); house(s, hx + 24, low - 14, 15, 9, true);
    ground(s, (x) => low - 4 - Math.sin(x / 30 + 2) * 3, ["L1", "L2", "L3"], 90);
  }), 0, 0);
  const x = Math.round(-w * 0.2 + (t / cut.long) * w * 1.05), y = low + 24, up = Math.round(Math.abs(Math.sin((ms / 1000) * Math.PI * 1)) * 2);
  walker(ctx, "night", x, y, ms);
  Look.draw(ctx, `map/hero-${g.run && g.run.who === "him" ? "him" : "her"}`, x + 14, y - 84 - up, { act: "sit", dir: "right", t: 0, neck: g.run && g.run.neck });
  ctx.drawImage(paint("carried2", w, h, (s) => { ground(s, (q) => low + 27 - Math.sin(q / 44) * 2, ["L1", "L2", "L3", "L4"], 60); bushes(s, low + 42, NIGHT, 5, 9); tuftsOf(s, w / 6, low + 52, h - 4, 4, "L1", "L2"); }), 0, 0);
}

// You light the torch, in the dark, and there's a lot more cave than you thought.
function torch(view, cut, g) {
  const { ctx, w, h } = view, t = cut.age, ms = (t * 1000) / 60, low = Math.round(h * 0.7), cx = Math.round(w / 2);
  const u = ease((t - 14) / 60), R = Math.round((Math.min(w, h) * 0.62 * u + Math.sin(t / 5) * 1.5) / 3) * 3;
  ctx.fillStyle = "#141a33"; ctx.fillRect(0, 0, w, h);
  const room = still("torch", w, h, (x) => Look.back(x, "cave", 0, { w, h, floor: low - 26 }));
  // The light has a ragged edge, in dots, and three steps.
  if (R > 4) {
    ctx.save(); ctx.beginPath();
    const gy = low - 22;
    for (let y = -R; y <= R; y += 3) { const q = Math.floor(Math.sqrt(R * R - y * y) / 3) * 3; ctx.rect(cx - q, gy + y, q * 2, 3); }
    ctx.clip(); ctx.drawImage(room, 0, 0); ctx.restore();
    ctx.drawImage(paint(`torchring${R}`, w, h, (s) => { for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const d = Math.hypot(x - cx, y - gy) / R; if (d < 1.02 && bayer(x, y) / 16 < (d - 0.62) * 2.7) s.set(x, y, "N"); else if (d < 0.4 && bayer(x, y) / 16 < (0.4 - d) * 0.8) s.set(x, y, "O"); } }), 0, 0);
  }
  tall(ctx, g, cx, low, t > 10 ? "cast" : "wind", Math.min(180, Math.max(0, (t - 10) * 16)));
  if (t > 12) {
    const fx = cx + 10, fy = low - 30, f = Math.floor(ms / 110) % 3;
    ctx.fillStyle = "#6e4a2c"; ctx.fillRect(fx, fy, 2, 9); ctx.fillStyle = "#4c331e"; ctx.fillRect(fx + 1, fy, 1, 9);
    for (const [c, r] of [["#a8541c", 5], ["#ff9e2c", 4], ["#ffd98a", 2]]) for (let y = -r * 2; y <= r; y += 1) { const q = Math.round((y > 0 ? Math.sqrt(1 - (y / r) ** 2) : 1 + y / (r * 2)) * r * 0.8); ctx.fillStyle = c; ctx.fillRect(fx + 1 - q + (y < -r ? [0, 1, -1][f] : 0), fy - 2 + y, q * 2 + 1, 1); }
    for (let i = 0; i < 12; i += 1) { const a = (t * (0.4 + grain(i, 1)) + i * 31) % 90; ctx.fillStyle = i % 2 ? "#ffd98a" : "#ff9e2c"; ctx.fillRect(Math.round(fx + (grain(i, 2) - 0.5) * 14 + Math.sin(a / 9 + i) * 5), Math.round(fy - 8 - a * 0.8), 1, 1); }
  }
}

// That's as far as today goes. You on the road, and one more hill than there was.
function sundown(view, cut, g) {
  const { ctx, w, h } = view, t = cut.age, ms = (t * 1000) / 60, low = Math.round(h * 0.62);
  ctx.drawImage(paint("sundown", w, h, (s) => {
    sky(s, low + 6, ["D1", "D2", "D3", "D4", "D5", "D6"]); s.oval(w * 0.7, low - 14, 17, 17, "D6"); s.oval(w * 0.7, low - 14, 14, 14, "E");
    spire(s, Math.round(w * 0.34), low - 92, low, { st: ["E1", "E2", "E3", "E4"], rf: ["E2", "E3", "E4"], line: "E2", wide: 8 });
    hill(s, (x) => low - 12 - Math.sin(x / 40 + 1) * 7 - Math.sin(x / 15) * 2, low + 20, ["E1", "E2", "E3"], 30);
    ground(s, (x) => low + 6 - Math.sin(x / 34) * 4, ["E1", "E2", "E3"], 80);
  }), 0, 0);
  walker(ctx, "dusk", Math.round(w * 0.82), low + 30, 0);
  ctx.drawImage(paint("sundown2", w, h, (s) => {
    bushes(s, low + 34, DUSK, 5, 9); const top = (x) => low + 36 - Math.sin(x / 50) * 2; ground(s, top, ["E2", "E3", "E4"], 70);
    for (let y = low + 44; y < low + 66; y += 1) for (let x = 0; x < w; x += 1) { const m = Math.sin(x / 23) * 1.6; if (y > low + 46 + m && y < low + 63 + m) s.set(x, y, grain(x, y, 4) > 0.9 ? "D4" : y < low + 48 + m ? "E3" : "E1"); }
    tuftsOf(s, w / 7, low + 74, h - 4, 4, "E1", "E2");
  }), 0, 0);
  hero(ctx, g, Math.round(w * 0.24 + t * 0.07), low + 58, "walk", "right", ms, { gear: g.run && g.run.torch ? ["torch"] : [] });
}

// You light the lamp. The hills go gold, one after another, all the way
// home. Then one of them stands up.
function stands(view, cut) {
  const { ctx, w, h } = view, t = cut.age, ms = (t * 1000) / 60, at = [0.44, 0.53, 0.63, 0.75], lamp = [Math.round(w * 0.2), Math.round(h * 0.3)];
  ctx.drawImage(paint("stands", w, h, (s) => { sky(s, h * 0.5, ["N1", "N2", "N3", "N4", "D1"]); stars(s, h * 0.4); }), 0, 0);
  const lit = (i) => ease((t - 50 - (3 - i) * 32) / 26);
  const land = (i, gold) => paint(`stands${i}${gold}`, w, h, (s) => {
    const y = h * at[i], top = (x) => y - Math.sin(x / (30 + i * 6) + i * 2.1) * (5 + i) - Math.sin(x / 13 + i) * 2, C = gold ? ["G1", "G2", "G3", "G4"] : ["L1", "L2", "L3", "L4"];
    ground(s, top, C, 46 + i * 8); for (let x = 9; x < w; x += 17 + i * 4) { const n = grain(x, i, 5); if (n > 0.45) { const r = 3 + i, b = Math.round(top(x)) + 2 - r; for (let q = -r; q <= r; q += 1) for (let p = -r; p <= r; p += 1) if (p * p + q * q <= r * r) s.tone(x + p, b + q, 0.45 + (p + q * 1.3) / (r * 4), C, 1); } }
    if (i < 3) for (const n of [0.36, 0.86]) if (grain(i, n * 10, 8) > 0.3) { const x = Math.round(w * n); house(s, x, Math.round(top(x)) + 2, 13, 8, true); }
  });
  const glow = (n) => paint(`standsglow${n}`, w, h, (s) => { const r = Math.min(w, h) * (0.4 + n * 0.012); for (let y = 0; y < h * 0.62; y += 1) for (let x = 0; x < Math.min(w, lamp[0] + r + 1); x += 1) { const d = Math.hypot(x - lamp[0], y - lamp[1]) / r; if (d < 1 && bayer(x, y) / 16 < (1 - d) * 0.75) s.set(x, y, d < 0.4 ? "P" : "G2"); } });
  const tower = (on) => paint(`standstower${on}`, w, h, (s) => { spire(s, lamp[0], lamp[1] - 8, h, { st: ["N5", "N4", "N3", "N2"], rf: ["A", "y", "z"], lamp: on ? "E" : "N", line: "N3", wide: 15 }); });
  if (t < 3) { at.forEach((_, i) => land(i, "gold")); glow(0); glow(1); tower(true); } // while it's still dark
  at.forEach((_, i) => {
    ctx.drawImage(land(i, ""), 0, 0);
    const u = lit(i);
    if (u > 0) { ctx.save(); ctx.beginPath(); const R = u * Math.hypot(w, h); for (let y = 0; y < h; y += 4) { const q = Math.sqrt(Math.max(0, R * R - (y - lamp[1]) ** 2)); ctx.rect(Math.round(lamp[0] - q), y, Math.round(q * 2), 4); } ctx.clip(); ctx.drawImage(land(i, "gold"), 0, 0); ctx.restore(); }
  });
  // The tower you're up, close by, and the light going round.
  const on = t > 8;
  if (on) ctx.drawImage(glow(Math.floor(t / 14) % 2), 0, 0);
  ctx.drawImage(tower(on), 0, 0);
}

const CAST = ["queen", "pip", "baker", "guard", "osk", "smith"];

// Sun up. He's gone round once and lain down, and he fits.
function asleep(view, cut, g) {
  const { ctx, w, h } = view, t = cut.age, ms = (t * 1000) / 60, low = Math.round(h * 0.62), cx = Math.round(w / 2);
  ctx.drawImage(paint("asleep", w, h, (s) => {
    sky(s, low, ["M1", "M2", "M3", "M4", "M5"]); s.oval(w * 0.84, low - 34, 15, 15, "M5"); s.oval(w * 0.84, low - 34, 12, 12, "E");
    heapcloud(s, Math.round(w * 0.12), Math.round(h * 0.3), Math.round(Math.min(w, 260) * 0.6), Math.round(h * 0.14), 3);
    hill(s, (x) => low - 14 - Math.sin(x / 38 + 1) * 8 - Math.sin(x / 17) * 3, low + 10, "bcd", 34);
    for (let x = 8; x < w; x += 23) if (grain(x, 2, 4) > 0.35 && Math.abs(x - cx) > 30) tree(s, x, Math.round(low - 12 - Math.sin(x / 38 + 1) * 8), 3 + Math.floor(grain(x, 3) * 2));
    spire(s, cx, Math.round(low - Math.min(150, h * 0.36)), low + 16, { lamp: "P", line: "K" });
    for (let y = low; y < h; y += 1) for (let x = 0; x < w; x += 1) lawn(s, x, y);
    bushes(s, low + 5, LEAF, 6, 8); for (let y = low + 9; y < h; y += 1) for (let x = 0; x < w; x += 1) lawn(s, x, y);
    // every town you lit, on its own bit of hill, windows still on
    (g.run ? g.run.lamps : []).slice(0, 4).forEach((id, i) => { const x = Math.round(w * [0.05, 0.84, 0.24, 0.68][i]), y = low - 4 - (i % 2) * 3; house(s, x, y, 15, 9, true); house(s, x + 12, y + 2, 11, 7, true); });
    meadow(s, low + 34, h, 8, () => true); flowers(s, Math.round((w * (h - low)) / 620), low + 40, h - 4, 12, () => true);
  }), 0, 0);
  const y = low + 46, x = cx - 4, b = Math.round(Math.sin(t / 80));
  Look.draw(ctx, "scene/pond-sleep", x, y, { act: "idle", t: ms });
  // Breakfast, up on top of him.
  const seats = [[-52, 62], [-30, 72], [-8, 66], [14, 72], [-40, 46], [4, 50]];
  CAST.forEach((who, i) => { const n = t - 90 - i * 26; if (n < 0) return; Look.draw(ctx, `map/${who}`, x + seats[i][0], y - seats[i][1] + 14 - b - Math.max(0, 12 - n), { act: n < 40 ? "cheer" : "sit", dir: i % 2 ? "left" : "right", t: ms }); });
  Look.draw(ctx, "map/becalyn", x + 42, y - 42 - b, { act: "stand", dir: "left", t: ms });
  hero(ctx, g, x + 26, y - 40 - b, "stand", "right", ms);
  if (t > 330) Look.draw(ctx, "map/goose", Math.round(Math.min(w * 0.2, (t - 330) * 0.4 - 10)), Math.round(low + (h - low) * 0.62), { act: t < 330 + w * 0.5 ? "walk" : "stand", dir: "right", t: ms });
}

// He goes. Everybody cheers, except Becalyn.
function driven(view, cut, g) {
  const { ctx, w, h } = view, t = cut.age, ms = (t * 1000) / 60, low = Math.round(h * 0.56), u = Math.min(1, t / cut.long);
  ctx.drawImage(paint("driven", w, h, (s) => {
    sky(s, low, ["D1", "D2", "D3", "D4", "D5", "D6"]); s.oval(w * 0.3, low - 20, 15, 15, "D6"); s.oval(w * 0.3, low - 20, 12, 12, "E");
    hill(s, (x) => low - 20 - Math.sin(x / 44 + 3) * 7, low + 10, ["E1", "E2", "E3"], 34); ground(s, (x) => low + 2 - Math.sin(x / 36) * 4, ["E1", "E2", "E3"], 70);
  }), 0, 0);
  const near = 1 - ease(u * 3.2);
  if (near > 0) walker(ctx, "dusk", Math.round(w * 0.5 + (1 - near) * w * 0.75), low + 28, ms, 0.8); else walker(ctx, "far", Math.round(w * (0.3 + u * 0.5)), low + 3, ms, 0.6);
  const y = Math.round(h * 0.82);
  ctx.drawImage(paint("driven2", w, h, (s) => {
    bushes(s, low + 34, DUSK, 5, 9); ground(s, (x) => low + 36 - Math.sin(x / 50) * 2, ["E2", "E3", "E4"], 60);
    stone(s, 0, y - 14, w, 16, true, ["E1", "E2", "E3", "E4"]); for (let q = y; q < h; q += 1) for (let x = 0; x < w; x += 1) { const r = Math.floor((q - y) / 9), o = x + (r % 2) * 11; s.set(x, q, (q - y) % 9 === 8 || o % 22 === 0 ? "E5" : grain(Math.floor(o / 22), r, 3) > 0.6 ? "E3" : "E4"); }
  }), 0, 0);
  const n = Math.min(CAST.length, Math.floor((w - 62) / 22)), row = y + 20, at = Math.max(14, w / 2 - 92), end = Math.min(w, Math.round(w / 2 + 104));
  CAST.slice(0, n).forEach((who, i) => Look.draw(ctx, `map/${who}`, Math.round(at + i * 22), row + (i % 2) * 6, { act: t < 420 && (t + i * 13) % 90 < 60 ? "cheer" : "stand", dir: "up", t: ms + i * 90 }));
  Look.draw(ctx, "map/becalyn", end - 16, row, { act: "stand", dir: "up", t: 0 });
  hero(ctx, g, end - (t > 380 ? 34 : 44), row + 3, "stand", t > 380 ? "right" : "up", ms);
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

/* ---------- the story, a screen at a time ---------- */

// comic.js draws them: SCREENS.<id>[n](view, { age, all, who, wear, neck }).
// Any that isn't drawn yet gets a plain picture from here, so the story's all
// there to be read and tapped through.
const hillside = (id, lit) => (view, cut) => {
  const { ctx, w, h } = view, low = Math.round(h * 0.6), tones = lit ? ["G1", "G2", "G3", "G4"] : ["L1", "L2", "L3", "L4"];
  ctx.drawImage(paint(`${id}${lit}`, w, h, (s) => { sky(s, low, lit ? ["M1", "M2", "M3", "M4", "M5"] : ["N1", "N2", "N3", "N4"]); if (!lit) { stars(s, low - 20); moon(s, w * 0.8, h * 0.16, 11); } ground(s, (x) => low - Math.sin((x / w) * Math.PI) * 34, tones, 90); }), 0, 0);
  void cut;
  return low;
};
const PLAIN = {
  opening: (view, cut, g) => { if (cut.panel > 2) letter(view, { ...cut, age: cut.all, long: 600 }, g); else Look.title(view.ctx, (cut.all * 1000) / 60, { w: view.w, h: view.h, logo: false }); },
  freed: (view, cut, g) => {
    const { ctx, w, h } = view, low = Math.round(h * 0.66), ms = (cut.all * 1000) / 60;
    ctx.drawImage(paint("freed", w, h, (s) => { stone(s, 0, 0, w, low, true, ["N4", "N3", "N2", "N1"]); for (const q of [0.24, 0.76]) { s.rect(Math.round(w * q) - 13, low - 92, 26, 60, "N1"); for (let k = 0; k < 7; k += 1) s.set(Math.round(w * q) - 11 + Math.floor(grain(k, q * 9) * 22), low - 90 + Math.floor(grain(k, 4) * 52), "E"); } ground(s, () => low, ["N5", "N4", "N3"], 70); }), 0, 0);
    Look.draw(ctx, "map/becalyn", Math.round(w * 0.56), low + 30, { act: "stand", dir: "left", t: ms });
    hero(ctx, g, Math.round(w * 0.4), low + 30, "stand", "right", ms, { gear: ["torch"] });
  },
  tower: (view, cut, g) => stands(view, { ...cut, age: cut.panel < 3 ? 1 : Math.min(400, (cut.panel - 3) * 60 + cut.age) }, g),
  change: (view, cut, g) => {
    const { ctx, w, h } = view, ms = (cut.all * 1000) / 60, x = Math.round(w / 2);
    if (cut.panel === 4) { // black, and then it looks at you
      ctx.fillStyle = "#06060e"; ctx.fillRect(0, 0, w, h);
      const u = ease(Math.max(0, cut.age - 40) / 26), look = Math.round(Math.sin(cut.age / 50) * 3), [ey, r] = [Math.round(h * 0.26), 26];
      if (u > 0) for (let j = -Math.round(17 * u); j <= Math.round(17 * u); j += 1) for (let i = -r; i <= r; i += 1) { if ((i / r) ** 2 + (j / (17 * u)) ** 2 > 1) continue; const d = Math.hypot(i - look, j); ctx.fillStyle = d < 5 ? "#06060e" : d < 11 ? "#e0282c" : d > 21 && (i + j) & 1 ? "#c8c4d4" : "#fdf8f0"; ctx.fillRect(x + i, ey + j, 1, 1); }
      return;
    }
    const low = hillside("change", false)(view, cut), y = low - 22;
    if (cut.panel > 1) shade(ctx, x, y + (cut.panel < 5 ? 0 : 40), cut.all, [0, 0, 0.12, 0.55, 0, 1][cut.panel], { size: cut.panel === 5 ? Math.max(1.4, (h * 0.5) / 112) : 1, color: "#06060e", solid: cut.panel === 5, eye: cut.panel === 5 ? 1 : 0 });
    if (cut.panel < 5) Look.draw(ctx, "map/becalyn", x, y + 2, { act: "stand", dir: "up", t: ms });
    hero(ctx, g, x - 4, low + 44, "stand", "up", ms, { gear: ["torch"] });
  },
  cure: (view, cut, g) => {
    const { ctx, w } = view, low = hillside("cure", true)(view, cut), ms = (cut.all * 1000) / 60, x = Math.round(w / 2);
    Look.draw(ctx, "map/becalyn", x + 9, low - 20, { act: cut.panel > 2 ? "stand" : "sit", dir: cut.panel > 2 ? "left" : "down", t: ms });
    hero(ctx, g, x - 12, low - 18, "stand", "right", ms);
  },
  home: (view, cut, g) => {
    const { ctx, w } = view, low = hillside("home", true)(view, cut), ms = (cut.all * 1000) / 60, x = Math.round(w / 2);
    ["king", "queen", "pip", "baker", "guard", "smith"].forEach((who, i) => Look.draw(ctx, `map/${who}`, x - 66 + i * 17, low + 6 + (i % 2) * 8, { act: (cut.all + i * 13) % 90 < 60 && i > 1 ? "cheer" : "stand", dir: "right", t: ms + i * 90 }));
    Look.draw(ctx, "map/becalyn", x + 44, low + 8, { act: "stand", dir: "left", t: ms });
    hero(ctx, g, x + 62, low + 10, "stand", "left", ms);
  },
};
// Each fills the whole screen. A drawn one is SCREENS.<id>[n] in comic.js; until then, one of the plain ones above.
const old = {};
function page(view, cut, g) {
  // The ones drawn right over the screen do their own dissolving, and cover the strip under it too.
  if (Drawn.COMIC[cut.page]) { Drawn.COMIC[cut.page](view, { panel: cut.panel, age: cut.age, all: cut.all, who: (g.run || {}).who || g.past.who, fade: g.fade }); return; }
  const r = g.run || {}, { ctx, w, h } = view, fn = null;
  // What you were looking at goes a dot at a time.
  if (cut.panel > 1 && cut.age < 20 && (old.page !== cut.page || old.panel !== cut.panel)) { const c = (old.c ||= document.createElement("canvas")); [c.width, c.height] = [w, h]; c.getContext("2d").drawImage(view.canvas, 0, 0); }
  old.page = cut.page; old.panel = cut.panel;
  if (fn) fn(view, { age: cut.age, all: cut.all, who: r.who || g.past.who, wear: r.wear || [], neck: r.neck });
  else PLAIN[cut.page](view, cut, g);
  const left = 16 - Math.floor(cut.age / 1.4);
  if (cut.panel > 1 && left > 0 && old.c && old.c.width === w && view.sieve) {
    const c = (old.mix ||= document.createElement("canvas")); if (c.width !== w || c.height !== h) [c.width, c.height] = [w, h];
    const x = c.getContext("2d"); x.globalCompositeOperation = "copy"; x.drawImage(old.c, 0, 0); x.globalCompositeOperation = "destination-in"; x.fillStyle = view.sieve(x, left); x.fillRect(0, 0, w, h);
    ctx.drawImage(c, 0, 0);
  }
}

// Words over a picture are ui.js's. Out of the dark and back into it is here.
const framed = (fn) => (view, cut, g) => { view.ctx.setTransform(1, 0, 0, 1, 0, 0); view.ctx.imageSmoothingEnabled = false; fn(view, cut, g); view.fade(g.fade || 0); };
export const CUTS = Object.fromEntries(Object.entries({ page, torch, sundown }).map(([k, f]) => [k, framed(f)]));
