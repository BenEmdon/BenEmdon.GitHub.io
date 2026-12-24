/*
  The Long Road to Dawnspire: the insides of the castle. Grey brick, tall
  windows down both sides with the light falling across the floor, one carpet
  up the middle to the stairs, doorways off to the side, long tables and potted ferns you can stand behind.
  Everything here has a job or it isn't here.
*/
import { spare } from "./slack.js?v=k3";
import { bayer } from "./places.js?v=k3";
import { T } from "./castle.js?v=k3";
import { chance as grain } from "./touch.js?v=k3";
import { isTemple, laid } from "./sanctum.js?v=k3";

const make = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const kept = new Map();
const once = (key, f) => { if (!kept.has(key)) { spare(); if (kept.size > 60) kept.delete(kept.keys().next().value); kept.set(key, f()); } return kept.get(key); };
const rows = (R, I) => { const c = make(Math.max(...R.map((r) => r.length)), R.length), x = c.getContext("2d"); R.forEach((r, j) => [...r].forEach((k, i) => { if (I[k]) { x.fillStyle = I[k]; x.fillRect(i, j, 1, 1); } })); return c; };

// Bricks, a cornice along the top and panels along the bottom.
export function wall(w, C) {
  const [, line, wallc, light, trim, wood, rail] = C;
  return once(`wall${wallc}${w}`, () => {
    const c = make(w, 44), x = c.getContext("2d"), box = (k, a, b, m, n) => { x.fillStyle = k; x.fillRect(a, b, m, n); };
    for (let y = 0; y < 32; y += 1) for (let a = 0; a < w; a += 1) { const r = Math.floor(y / 6), o = a + (r % 2) * 7, v = 0.7 - y / 48 + (grain(Math.floor(o / 14), r, 3) - 0.5) * 0.26; box(y % 6 === 5 || o % 14 === 0 ? line : v * 16 > bayer(a, y) ? light : wallc, a, y, 1, 1); }
    box(trim, 0, 0, w, 2); box(line, 0, 2, w, 1); box(rail, 0, 32, w, 2); box(line, 0, 34, w, 1); box(wood, 0, 35, w, 9);
    for (let a = 4; a < w - 6; a += 16) { box(line, a, 37, 11, 5); box(rail, a + 1, 38, 9, 3); box(wood, a + 2, 39, 8, 2); }
    return c;
  });
}
// A tall arched window, moon-blue, in a pale frame.
const window = (C) => once(`win${C[2]}`, () => {
  const [w1, w2, w3] = C[8] || ["#a8ccf4", "#5c84cc", "#34509c"];
  const c = make(18, 28), x = c.getContext("2d"), inside = (a, b, r) => (b < 9 ? Math.hypot(a - 8.5, (b - 9) * 0.95) < r : Math.abs(a - 8.5) < r);
  for (let b = 0; b < 26; b += 1) for (let a = 0; a < 18; a += 1) {
    const q = inside(a, b, 8.6) ? (inside(a, b, 6.6) && b < 24 ? 2 : 1) : 0; if (!q) continue;
    const v = 0.9 - b / 26 - (a - 8) / 40;
    x.fillStyle = q === 1 ? (a < 8 ? "#e4d4c4" : "#b09c9c") : a === 8 || a === 9 ? "#54587c" : b === 13 ? "#54587c" : v * 16 > bayer(a, b) ? w1 : v * 16 + 9 > bayer(a, b) ? w2 : w3; x.fillRect(a, b, 1, 1);
  }
  x.fillStyle = "#f4e8d4"; x.fillRect(0, 25, 18, 2); x.fillStyle = "#6c5868"; x.fillRect(0, 27, 18, 1);
  return c;
});

// The wall down each side, seen nearly edge on: its top, and a strip of brick.
export const BAND = 13;
const side = (h, C) => once(`side${C[2]}${h}`, () => {
  const [, line, brick, light, trim, , rail] = C, c = make(BAND, h), x = c.getContext("2d"), box = (k, a, b, m, n) => { x.fillStyle = k; x.fillRect(a, b, m, n); };
  for (let y = 0; y < h; y += 1) for (let a = 4; a < BAND; a += 1) { const r = Math.floor(y / 12), v = 0.62 - (a - 4) / 22 + (grain(r, 2, 6) - 0.5) * 0.3; box(y % 12 === 11 || (a === 8 && r % 2) ? line : v * 16 > bayer(a, y) ? light : brick, a, y, 1, 1); }
  box(trim, 0, 0, 3, h); box(rail, 2, 0, 1, h); box(line, 3, 0, 1, h); box(line, BAND - 1, 0, 1, h);
  return c;
});
// A window in it, nearly edge on too, and the light it lets fall across the floor.
const slot = (C) => once(`slot${C[2]}`, () => {
  const [w1, w2, w3] = C[8] || ["#a8ccf4", "#5c84cc", "#34509c"], c = make(BAND, 38), x = c.getContext("2d");
  for (let a = 3; a < BAND; a += 1) { const top = Math.round((BAND - a) * 0.5), end = 37 - Math.round((a - 3) * 0.2); for (let y = top; y < end; y += 1) { const rim = a < 5 || a > BAND - 2 || y < top + 2 || y > end - 3, v = 1 - (y - top) / 40 - a / 40; x.fillStyle = rim ? (y > end - 3 || a > BAND - 2 ? C[4] : C[6]) : y === top + 11 || y === top + 22 ? C[1] : v * 16 > bayer(a, y) ? w1 : v * 16 + 8 > bayer(a, y) ? w2 : w3; x.fillRect(a, y, 1, 1); } }
  return c;
});
const LONG = 124, FALL = 0.52;
const beam = (C, long = LONG) => once(`beam${C[2]}${long}`, () => {
  const tall = Math.ceil(30 + long * 0.64), c = make(long, tall), x = c.getContext("2d"); x.fillStyle = (C[8] && C[8][3]) || (long > LONG ? "#fff0cc" : "#cfe2ff");
  for (let a = 0; a < long; a += 1) for (let y = 0; y < tall; y += 1) { const wide = 27 + a * 0.12, v = y - a * FALL; if (v < 0 || v > wide) continue; const u = v / wide, bar = Math.abs(u - 0.34) < 0.03 || Math.abs(u - 0.68) < 0.03, edge = Math.min(v, wide - v) < 2 ? 3 : 0; if (!bar && bayer(a, y) < 10 - a * (9.3 / long) - edge) x.fillRect(a, y, 1, 1); }
  return c;
});
// The floor of a great hall: a line of pale stone round the edge, and a small star let into it now and then.
function inlay(ctx, p, C, [a, b, c, d], { PX, PY }, mid) {
  const [, line, , , trim] = C, dot = (k, x, y, w = 1, h = 1) => { ctx.fillStyle = k; ctx.fillRect(x, y, w, h); }, free = (x, y) => [[0, 0], [-1, 0], [1, 0], [0, -1]].every(([i, j]) => ".:".includes((p.t[y + j] || [])[x + i] || "#")), STAR = ["....k....", "...kak...", "...kak...", ".kkaadkk.", "kaaacdddk", ".kkbddkk.", "...kdk...", "...kdk...", "....k...."];
  ctx.globalAlpha = 0.5; for (const q of [9, 12]) { dot(q === 9 ? trim : line, a + q, b + 8, 1, d - b - 8); dot(q === 9 ? trim : line, c - q - 1, b + 8, 1, d - b - 8); }
  ctx.globalAlpha = 0.62;
  for (let y = 4; y < p.h - 2; y += 4) for (const s of [-1, 1]) for (const far of [4, 8, 12]) { const X = Math.round((mid - a) / T + s * far + a / T - PX - 0.5), Y = y + (far === 8 ? 2 : 0); if (!free(X, Y) || p.things.some((o) => Math.abs(o.x - X) < 2 && Math.abs(o.y - Y) < 2)) continue; STAR.forEach((r, j) => [...r].forEach((k, i) => { if (k !== ".") dot({ k: line, a: "#e8dcc8", b: "#c8a868", c: "#f4cc74", d: "#8c7c94" }[k], (X + PX) * T + 4 + i, (Y + PY) * T + 4 + j); })); }
  ctx.globalAlpha = 1;
}

// The big doors, wide open, and a garden out there in the sun.
function doors(x, a, foot, w, C) {
  const [, line, , , trim, , rail] = C, box = (k, p, q, m, n) => { x.fillStyle = k; x.fillRect(p, q, m, n); };
  box(trim, a - 6, foot - 38, w + 12, 38); box(line, a - 2, foot - 36, w + 4, 36); box(trim, a - 3, foot - 42, w + 6, 5); box(rail, a - 3, foot - 38, w + 6, 1); box("#f4d070", a + w / 2 - 3, foot - 42, 6, 4);
  for (let j = 0; j < 35; j += 1) for (let i = 0; i < w; i += 1) {
    const hedge = 15 + Math.round(Math.abs(Math.sin(i / 5.1)) * 2), mid = Math.abs(i - w / 2 + 0.5) < 4 + (j - 18) * 0.42;
    x.fillStyle = j < hedge ? (bayer(i, j) < 16 - j ? "#a4d4f4" : "#e4f4fc") : j < 21 ? (bayer(i, j) < 8 ? "#4c8c44" : "#386c40") : mid ? (bayer(i, j) < 5 ? "#e8d4a0" : "#f4e4b8") : bayer(i, j) < 6 ? "#8cc45c" : "#74b050";
    x.fillRect(a + i, foot - 35 + j, 1, 1);
  }
  for (const d of [0, 1]) { const p = d ? a + w - 6 : a; box("#6c4430", p, foot - 35, 6, 35); box("#8c5c3c", p + (d ? 2 : 1), foot - 34, 3, 33); for (const q of [6, 16, 26]) box("#f4d070", p + 1, foot - 35 + q, 4, 1); }
  box("rgba(255,250,220,.5)", a + 6, foot - 1, w - 12, 1);
}

// Stairs going up into the dark, with a pale arch round them.
function stairs(x, a, foot, w, C, shut) {
  const [, line, , , trim, wood] = C, box = (k, p, q, m, n) => { x.fillStyle = k; x.fillRect(p, q, m, n); };
  box(trim, a - 5, foot - 32, w + 10, 32); box(line, a - 2, foot - 30, w + 4, 30); box(trim, a - 3, foot - 36, w + 6, 4); box(trim, a + 1, foot - 38, w - 2, 2);
  box("#8c7060", a - 5, foot - 32, 1, 32); box("#8c7060", a + w + 4, foot - 36 + 4, 1, 32);
  if (shut) { box(wood, a, foot - 28, w, 28); for (let i = 3; i < w; i += 6) box(line, a + i, foot - 28, 1, 28); return; }
  for (let i = 0; i < 6; i += 1) { const y = foot - 28 + i * 5, k = ["#1c1834", "#2c2648", "#40385e", "#5a4e78", "#786a94", "#9a8cb0"][i]; box(k, a, y, w, 5); box("rgba(255,240,220,.28)", a, y, w, 1); box("rgba(10,8,24,.45)", a, y + 4, w, 1); }
}

// The face of an upper floor, a tile of it: a rail along the top to lean on,
// bricks, and the panels at the bottom. It's drawn where it stands.
export function ledge(ctx, a, b, p, x, y, C) {
  const on = (i, j) => (p.t[y + j] || [])[x + i] === "K";
  const [, line, brick, light, trim, wood, rail] = C, box = (k, i, j, w, h) => { ctx.fillStyle = k; ctx.fillRect(a + i, b + j, w, h); };
  const [up, down] = [on(0, -1), on(0, 1)];
  for (let j = 0; j < 16; j += 1) for (let i = 0; i < 16; i += 1) { const r = Math.floor((j + (up ? 16 : 0)) / 6), o = i + x * 16 + (r % 2) * 7, q = (j + (up ? 16 : 0)) % 6 === 5 || o % 14 === 0, v = 0.5 - (j + (up ? 16 : 0)) / 70 + (grain(Math.floor(o / 14), r, 5) - 0.5) * 0.24; box(q ? line : v * 16 > bayer(a + i, j) ? light : brick, i, j, 1, 1); }
  if (!up) {
    // Balusters, with the upper floor showing between them.
    box(line, 0, -8, 16, 2); box(trim, 0, -7, 16, 2); box(rail, 0, -5, 16, 1);
    for (let i = 1; i < 16; i += 5) { box(line, i, -4, 4, 5); box(trim, i + 1, -4, 2, 5); }
    box(trim, 0, 0, 16, 2); box(rail, 0, 2, 16, 1); box(line, 0, 3, 16, 1);
  }
  if (!down) { box(rail, 0, 6, 16, 1); box(line, 0, 7, 16, 1); box(wood, 0, 8, 16, 8); box(line, 2, 10, 12, 4); box(rail, 3, 11, 10, 2); box("rgba(10,8,24,.35)", 0, 16, 16, 3); }
}
// A flight of stairs going up through it, a tile at a time, with a runner
// up the middle and a stone rail at each side.
export function flight(ctx, a, b, p, x, y, C) {
  const at = (i, j) => (p.t[y + j] || [])[x + i];
  const [, line, , , trim, , rail] = C, red = C[7] || ["#a8344a", "#8c2840", "#f0c068"], box = (k, i, j, w, h) => { ctx.fillStyle = k; ctx.fillRect(a + i, b + j, w, h); };
  let l = 0, r = 0; while (at(-l - 1, 0) === "I") l += 1; while (at(r + 1, 0) === "I") r += 1;
  const top = at(0, -1) === "I" ? 0 : -3, end = at(0, 1) === "I" ? 16 : 18, first = at(0, -1) !== "I";
  const wide = l + r + 1, mid = (l * 16) - ((wide * 16) >> 1); // from the middle of the flight to here
  for (let j = top; j < end; j += 4) {
    const k = (j + (first ? 0 : 16)) / 36; // paler towards the bottom, where the light is
    box(k < 0.3 ? C[5] : k < 0.65 ? C[2] : C[3], 0, j, 16, 2); box(trim, 0, j, 16, 1); box(line, 0, j + 2, 16, 2);
    if (isTemple(p.look)) { for (let i = 0; i < 16; i += 1) if (Math.abs(mid + i + 0.5) < 18 - bayer(i, j) * 0.7) box("#f0e4d8", i, j, 1, 2); continue; } // worn pale up the middle
    for (let i = 0; i < 16; i += 1) { const u = Math.abs(mid + i + 0.5); if (u < 16) box(u > 14 ? red[2] : j < top + 1 && first ? red[0] : red[0], i, j, 1, 2); if (u < 16) box(u > 14 ? "#b08038" : red[1], i, j + 2, 1, 2); }
  }
  for (const [is, i] of [[l === 0, 0], [r === 0, 11]]) if (is) { box(line, i, top - 5, 5, end - top + 5); box(trim, i + 1, top - 4, 3, end - top + 3); box(rail, i + 3, top - 4, 1, end - top + 3); if (first) { box(line, i - 1, top - 9, 7, 5); box(trim, i, top - 8, 5, 3); } if (at(0, 1) !== "I") { box(line, i - 1, end - 8, 7, 9); box(trim, i, end - 7, 5, 7); } }
}

// One picture and one lot of dots, used again and again: a room's walls are big, and throwing them away makes a phone stop to clear up.
let pad = null, dust = null;
function scratch(w, h) {
  if (!pad) pad = make(1, 1);
  if (pad.width < w || pad.height < h) { pad.width = Math.max(pad.width, w); pad.height = Math.max(pad.height, h); }
  if (!dust || dust.length < w * h * 4) dust = new Uint8ClampedArray(w * h * 4);
  const part = new Uint8ClampedArray(dust.buffer, 0, w * h * 4); part.fill(0);
  return new ImageData(part, w, h);
}

// What's round a room: the thick of the wall, with its stones showing near the light and gone further out.
function* beyond(ctx, [l, t, r, u], W, H, C) {
  const rgb = (k) => { const n = parseInt(k.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }, [edge, face, lit] = [rgb(C[1]), rgb(C[5]), rgb(C[2])], far = 62;
  l = Math.floor(l); t = Math.floor(t); r = Math.ceil(r); u = Math.ceil(u);
  // Four strips, one each side. Anything worked out for a whole brick is worked out once for it.
  const strip = (x0, y0, x1, y1) => {
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(W, x1); y1 = Math.min(H, y1); const w = x1 - x0, h = y1 - y0; if (w < 1 || h < 1) return;
    const img = scratch(w, h), k = pad.getContext("2d"), D = new Uint32Array(img.data.buffer, 0, w * h), rough = new Float32Array((w >> 4) + 2), stone = new Float32Array(Math.ceil(w / 22) + 3);
    for (let y = y0, was = -1, wall = -1; y < y1; y += 1) {
      const row = Math.floor(y / 9), off = (row % 2) * 11 + Math.floor(grain(row, 1, 33) * 6), first = Math.floor((x0 + off) / 22), dy = Math.max(t - y, 0, y - u + 1);
      if (y >> 3 !== was) { was = y >> 3; for (let i = 0; i < rough.length; i += 1) rough[i] = (grain((x0 >> 4) + i, was, 31) - 0.5) * 0.3; }
      if (row !== wall) { wall = row; for (let i = 0; i < stone.length; i += 1) stone[i] = 0.5 + grain(first + i, row, 35) * 0.35; }
      for (let x = x0; x < x1; x += 1) {
        const dx = x < l ? l - x : x >= r ? x - r + 1 : 0, d = dx && dy ? Math.sqrt(dx * dx + dy * dy) : dx + dy; if (d > far) continue;
        const v = 1 - d / far + rough[(x >> 4) - (x0 >> 4)], o = x + off, q = o % 22, b = (bayer(x, y) + 0.5) / 16, up = y % 9 === 0 || q === 1;
        if (y % 9 === 8 || q === 0) { if (v * 1.5 > b) D[(y - y0) * w + x - x0] = edge; } else if (up ? v * 0.95 > b : v * stone[Math.floor(o / 22) - first] > b) D[(y - y0) * w + x - x0] = up && v > 0.45 ? lit : face;
      }
    }
    k.putImageData(img, 0, 0); ctx.drawImage(pad, 0, 0, w, h, x0, y0, w, h);
  };
  strip(l - far, t - far, r + far, t); yield; strip(l - far, u, r + far, u + far); yield;
  for (let y = t; y < u; y += 110) { const e = Math.min(u, y + 110); strip(l - far, y, l, e); strip(r, y, r + far, e); yield; }
}

// A piece at a time: whoever's putting it together stops at any `yield` if the time's up, and goes on from there.
export function* castle(ctx, p, C, { PX, PY, ground, dim }) {
  const [out, line, , , trim] = C;
  const [a, b, c, d] = [(1 + PX) * T, (2 + PY) * T, (p.w - 1 + PX) * T, (p.h - 1 + PY) * T];
  const box = (k, x, y, w, h) => { ctx.fillStyle = k; ctx.fillRect(x, y, w, h); };
  const W = (p.w + PX * 2) * T, H = (p.h + PY * 2) * T;
  box(out, 0, 0, W, b); box(out, 0, d, W, H - d); box(out, 0, 0, a, H); box(out, c, 0, W - c, H);
  yield; yield* beyond(ctx, [a - BAND, b - 48, c + BAND, d + 4], W, H, C);
  box(line, a - BAND - 1, b - 48, c - a + BAND * 2 + 2, d - b + 52); box(trim, a - BAND - 1, b - 48, c - a + BAND * 2 + 2, 2);
  ctx.drawImage(ground, a, b, c - a, d - b, a, b, c - a, d - b);
  yield;
  if (p.look === "halls" && p.start) inlay(ctx, p, C, [a, b, c, d], { PX, PY }, (p.start[0] + 0.5 + PX) * T);
  yield;
  ctx.drawImage(wall(c - a, C), a, b - 44);
  box("rgba(20,10,30,.3)", a, b, c - a, 4); box("rgba(20,10,30,.3)", a, b, 2, d - b); box("rgba(20,10,30,.3)", c - 2, b, 2, d - b);
  // The walls down the sides. The windows are in those, and nowhere else.
  yield;
  const band = side(d - b + 44, C);
  ctx.drawImage(band, a - BAND, b - 44);
  ctx.save(); ctx.translate(c + BAND, b - 44); ctx.scale(-1, 1); ctx.drawImage(band, 0, 0); ctx.restore();
  for (const y of p.panes || []) for (const right of [false, true]) {
    yield;
    const q = (y + PY) * T - 14;
    ctx.save(); ctx.translate(right ? c + BAND : a - BAND, q); if (right) ctx.scale(-1, 1);
    ctx.drawImage(slot(C), 0, 0);
    if (!dim) { ctx.beginPath(); ctx.rect(0, b - 44 - q, c - a + BAND * 2, d - b + 44); ctx.clip(); ctx.globalAlpha = p.look === "palace" ? 0.62 : p.look === "halls" ? 0.5 : 0.42; ctx.drawImage(p.look === "halls" ? beam(C, 190) : beam(C), BAND, 6); ctx.globalAlpha = 1; }
    ctx.restore();
  }
  yield;
  // Only one you're meant to look out of is ever in the far wall.
  const main = p.exits[0];
  for (const o of p.things) if (o.name === "window") ctx.drawImage(window(C), (o.x + PX + 0.5) * T - 9, b - 41);
  // One carpet, from the door you came in by up to the stairs.
  const s = p.start, red = C[7] || ["#a8344a", "#8c2840", "#f0c068"];
  if (isTemple(p.look)) ctx.drawImage(laid(p, { PX, PY }), 0, 0);
  else if (main && s) {
    const wide = p.look === "palace" ? T * 2 + 4 : T * 2, x = Math.round((p.look === "palace" ? main.x + 1 : s[0] + 0.5) * T + PX * T - wide / 2), w = wide, top = Math.abs(main.x + (main.w || 1) / 2 - 0.5 - s[0]) < 1.1 ? b : d - T * 2;
    let y0 = d; for (let y = p.h - 2; y >= (top - PY * T) / T; y -= 1) { const k = (p.t[y] || [])[s[0]]; if ("#oS~%b".includes(k)) break; y0 = (y + PY) * T; }
    if (d - y0 >= T) { box(red[1], x, y0, w, d - y0); box(red[0], x + 2, y0, w - 4, d - y0); box(red[2], x + 1, y0, 1, d - y0); box(red[2], x + w - 2, y0, 1, d - y0); ctx.fillStyle = red[1]; for (let y = y0 + 6; y < d - 3; y += 12) { const m = x + (w >> 1); ctx.fillRect(m - 1, y, 2, 1); ctx.fillRect(m - 2, y + 1, 4, 2); ctx.fillRect(m - 1, y + 3, 2, 1); } box(red[2], x + 4, y0, 1, d - y0); box(red[2], x + w - 5, y0, 1, d - y0); if (y0 > b) box(red[2], x + 1, y0, w - 2, 1); }
  }
  yield;
  for (const e of p.exits) if (p.look === "palace") doors(ctx, (e.x + PX) * T, b, T * (e.w || 1), C); else stairs(ctx, (e.x + PX) * T, b, T * (e.w || 1), C, e.shut);
  // Doorways off to the side: a gap in the wall with the floor going on through it.
  for (const l of Object.values(p.links)) if (l.name === "gap") {
    const left = l.x <= 1, y = (l.y + PY) * T, h = T * (l.h || 1), x = left ? a - 22 : c, w = 22;
    for (let i = 0; i < w; i += 1) for (let j = 0; j < h; j += 1) { const far = left ? w - i : i + 1; ctx.fillStyle = far * 0.72 > bayer(i, j) ? "#120c1c" : far * 1.3 > bayer(i, j) ? C[5] : C[6]; ctx.fillRect(x + i, y + j, 1, 1); }
    box(trim, x, y - 3, w, 3); box(line, x, y - 4, w, 1); box(trim, x, y + h, w, 2); box(trim, left ? a - 4 : c, y - 8, 4, 8); box(trim, left ? a - 4 : c, y + h, 4, 5);
  }
  // And the way you came in, at the bottom.
  if (s && p.type !== "side") { const w = p.look === "palace" ? T * 2 + 4 : T * 2, x = Math.round((p.look === "palace" ? main.x + 1 : s[0] + 0.5) * T + PX * T - w / 2); box(trim, x - 4, d, w + 8, 4); box(line, x - 1, d, w + 2, 4); box(isTemple(p.look) ? C[6] : red[1], x, d, w, 4); }
}

const FERN = ["......k....kk......", "..kk.kgk..kggk.....", ".kggkkggkkgghk.kk..", "..kgggkgggghkkkggk.", "kk.kkhggkghkkgggk..", "ggkkggkhggkkgghkk..", ".khgggghkgkggkkggk.", "..kkkhggkggkhggggk.", ".kggggkhgghgggkkk..", "kgghkkkghgkkkhggk..", ".kk..kghkghk..kkk..", "....kgk.khkgk......", ".....kkkkkkkk......", "....kaaaaaabck.....", "....kkkkkkkkkk.....", ".....kaaabbck......", ".....kaaabbck......", "......kabbck.......", "......kkkkkk......."];
export const fern = () => once("fern", () => rows(FERN, { k: "#1c2434", g: "#4c9c58", h: "#8cd070", a: "#e09058", b: "#b8603c", c: "#8c4030" }));

// Tables pushed together make one long one, laid for as many as there is room for.
export const table = (n) => once(`table${n}`, () => {
  const w = n * T, c = make(w + 2, 26), x = c.getContext("2d"), box = (k, a, b, m, q) => { x.fillStyle = k; x.fillRect(a, b, m, q); };
  box("rgba(24,16,48,.35)", 1, 22, w, 3); box("#2c1c28", 0, 3, w + 2, 20); box("#fff4dc", 1, 4, w, 11); box("#e4cfb4", 1, 15, w, 6); box("#c8a88c", 1, 20, w, 2); box("#b03448", 1, 8, w, 3); box("#8c2840", 1, 11, w, 1);
  for (let a = 5; a < w; a += 9) box("#ccae90", a, 15, 1, 6);
  for (let i = 0; i < n; i += 1) { const a = i * T + 4; if (i % 2 === 0) { box("#8c90a8", a, 5, 8, 5); box("#e8ecf4", a + 1, 5, 6, 4); box("#d8843c", a + 2, 4, 4, 3); box("#f4b45c", a + 2, 4, 3, 1); } else { box("#c89030", a + 3, 3, 2, 7); box("#f8d468", a + 3, 3, 1, 7); box("#fff4b0", a + 3, 0, 2, 3); box("#ff9c3c", a + 3, 2, 2, 1); } }
  return c;
});

// The shine on a window you can look out of: the same slant of light, across the glass.
export function glint(ctx, x, y, u) {
  const at = Math.round(-6 + u * 52); ctx.fillStyle = "#fffbe4";
  for (let j = 0; j < 22; j += 1) { const i = at - 22 + j; for (const k of [0, 1, 2, 5]) if (i + k > 2 && i + k < 15) ctx.fillRect(x - 9 + i + k, y + 2 + j, 1, 1); }
  if (u > 0.72) { const q = u < 0.86 ? 2 : 1; ctx.fillRect(x + 7 - q, y + 2, q * 2 + 1, 1); ctx.fillRect(x + 7, y + 2 - q, 1, q * 2 + 1); }
}

// An iron bowl on three legs, big enough to see from across the room. Cold, or lit.
const BOWL = ["..kkkkkkkkkkkk..", ".kaabbbbbbbbcck.", "kabdddddddddddck", "kabddededdedddck", ".kabbbbbbbbbcck.", ".kkabbbbbbbcckk.", "..kkkkkkkkkkkk..", "...kbk.kk.kck...", "...kbk.bk.kck...", "..kbk..bk..kck..", "..kbk..bk..kck..", ".kkk...kk...kkk."];
const bowl = (lit) => once(`bowl${lit}`, () => rows(BOWL, { k: "#1c1828", a: "#a8a4b8", b: "#6c6880", c: "#444058", d: lit ? "#f8a03c" : "#2c2838", e: lit ? "#fff0b0" : "#4c4458" }));
export function brazier(ctx, x, y, lit, tick) {
  ctx.fillStyle = "rgba(16,12,32,.35)"; ctx.fillRect(x - 7, y - 1, 15, 3);
  ctx.drawImage(bowl(lit), x - 8, y - 11);
  if (!lit) return;
  const n = Math.floor(tick / 7);
  for (const [c, r, up] of [["#d8502c", 6, 15], ["#f8943c", 5, 12], ["#ffd468", 3, 9], ["#fffbe0", 1.6, 5]]) for (let j = 0; j < up; j += 1) {
    const v = j / up, w = r * Math.sqrt(1 - v) * (0.86 + grain(j >> 1, n, r | 0) * 0.3), lean = Math.sin(tick / 9 + j / 4) * v * 1.8;
    ctx.fillStyle = c; ctx.fillRect(Math.round(x - w + lean), y - 9 - j, Math.max(1, Math.round(w * 2)), 1);
  }
  for (let i = 0; i < 3; i += 1) { const u = (tick * (0.6 + i * 0.13) + i * 19) % 34; ctx.fillStyle = u < 18 ? "#ffd468" : "#e8643c"; ctx.fillRect(Math.round(x + Math.sin(u / 5 + i * 2) * 5), Math.round(y - 16 - u), 1, 1); }
}
