/*
  The Long Road to Dawnspire: the insides of the castle. A back wall with
  arched windows and the moon coming through them, one carpet to the stairs,
  doorways off to the side, long tables and potted ferns you can stand behind.
  Everything here has a job or it isn't here.
*/
import { bayer } from "./places.js?v=k3";
import { T } from "./castle.js?v=k3";
import { chance as grain } from "./touch.js?v=k3";

const make = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const kept = new Map();
const once = (key, f) => { if (!kept.has(key)) { if (kept.size > 60) kept.delete(kept.keys().next().value); kept.set(key, f()); } return kept.get(key); };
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
// What the moon leaves on the floor under it, leaning a little.
const moon = (C) => once(`moon${C[2]}`, () => { const c = make(34, 38), x = c.getContext("2d"); x.fillStyle = (C[8] && C[8][3]) || "#cfe2ff"; for (let b = 0; b < 38; b += 1) for (let a = 0; a < 34; a += 1) { const u = a - 6 - b * 0.32; if (u >= 0 && u < 13 && u !== 6 && b !== 17 && bayer(a, b) < 9 - b * 0.21) x.fillRect(a, b, 1, 1); } return c; });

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
    box(k < 0.3 ? "#8c7c98" : k < 0.65 ? "#a090ac" : "#b4a4bc", 0, j, 16, 2); box("#d8c8d4", 0, j, 16, 1); box("#5c4c74", 0, j + 2, 16, 2);
    for (let i = 0; i < 16; i += 1) { const u = Math.abs(mid + i + 0.5); if (u < 16) box(u > 14 ? red[2] : j < top + 1 && first ? red[0] : red[0], i, j, 1, 2); if (u < 16) box(u > 14 ? "#b08038" : red[1], i, j + 2, 1, 2); }
  }
  for (const [is, i] of [[l === 0, 0], [r === 0, 11]]) if (is) { box(line, i, top - 5, 5, end - top + 5); box(trim, i + 1, top - 4, 3, end - top + 3); box(rail, i + 3, top - 4, 1, end - top + 3); if (first) { box(line, i - 1, top - 9, 7, 5); box(trim, i, top - 8, 5, 3); } if (at(0, 1) !== "I") { box(line, i - 1, end - 8, 7, 9); box(trim, i, end - 7, 5, 7); } }
}

export function castle(ctx, p, C, { PX, PY, ground, dim }) {
  const [out, line, , , trim] = C;
  const [a, b, c, d] = [(1 + PX) * T, (2 + PY) * T, (p.w - 1 + PX) * T, (p.h - 1 + PY) * T];
  const box = (k, x, y, w, h) => { ctx.fillStyle = k; ctx.fillRect(x, y, w, h); };
  const W = (p.w + PX * 2) * T, H = (p.h + PY * 2) * T;
  box(out, 0, 0, W, b); box(out, 0, d, W, H - d); box(out, 0, 0, a, H); box(out, c, 0, W - c, H);
  box(line, a - 4, b - 48, c - a + 8, d - b + 52); box(trim, a - 4, b - 48, c - a + 8, 1);
  ctx.drawImage(ground, a, b, c - a, d - b, a, b, c - a, d - b);
  ctx.drawImage(wall(c - a, C), a, b - 44);
  box("rgba(20,10,30,.3)", a, b, c - a, 4); box("rgba(20,10,30,.3)", a, b, 2, d - b); box("rgba(20,10,30,.3)", c - 2, b, 2, d - b);
  // Windows in pairs either side of the stairs, never behind anything tall.
  const main = p.exits[0], mid = main ? (main.x + PX + (main.w || 1) / 2) * T : (a + c) / 2;
  const clear = (x) => x > a + 10 && x < c - 10 && p.exits.every((e) => Math.abs((e.x + PX + (e.w || 1) / 2) * T - x) > 20 + 8 * (e.w || 1)) && [-8, 7].every((k) => { const t = (p.t[2] || [])[Math.floor((x + k) / T) - PX]; return t !== "o" && t !== "#"; });
  const own = p.things.filter((o) => o.name === "window").map((o) => (o.x + PX + 0.5) * T), at = [...own];
  for (const s of [-1, 1]) for (let i = 0; i < 4; i += 1) { const x = Math.round(mid + s * (52 + i * 44)); if (clear(x) && own.every((k) => Math.abs(k - x) > 26)) at.push(x); }
  for (const x of at) { ctx.drawImage(window(C), x - 9, b - 41); if (!dim) { ctx.globalAlpha = C[8] ? 0.5 : 0.34; ctx.drawImage(moon(C), x - 12, b + 2); ctx.globalAlpha = 1; } }
  // One carpet, from the door you came in by up to the stairs.
  const s = p.start, red = C[7] || ["#a8344a", "#8c2840", "#f0c068"];
  if (main && s) {
    const x = (s[0] + PX) * T, w = T, top = Math.abs(main.x + (main.w || 1) / 2 - 0.5 - s[0]) < 1.1 ? b : d - T * 2;
    let y0 = d; for (let y = p.h - 2; y >= (top - PY * T) / T; y -= 1) { const k = (p.t[y] || [])[s[0]]; if ("#oS~%b".includes(k)) break; y0 = (y + PY) * T; }
    if (d - y0 >= T) { box(red[1], x, y0, w, d - y0); box(red[0], x + 2, y0, w - 4, d - y0); box(red[2], x + 1, y0, 1, d - y0); box(red[2], x + w - 2, y0, 1, d - y0); ctx.fillStyle = red[1]; for (let y = y0 + 6; y < d - 3; y += 12) { ctx.fillRect(x + 7, y, 2, 1); ctx.fillRect(x + 6, y + 1, 4, 2); ctx.fillRect(x + 7, y + 3, 2, 1); } if (y0 > b) box(red[2], x + 1, y0, w - 2, 1); }
  }
  for (const e of p.exits) stairs(ctx, (e.x + PX) * T, b, T * (e.w || 1), C, e.shut);
  // Doorways off to the side: a gap in the wall with the floor going on through it.
  for (const l of Object.values(p.links)) if (l.name === "gap") {
    const left = l.x <= 1, y = (l.y + PY) * T, h = T * (l.h || 1), x = left ? a - 22 : c, w = 22;
    for (let i = 0; i < w; i += 1) for (let j = 0; j < h; j += 1) { const far = left ? w - i : i + 1; ctx.fillStyle = far * 0.72 > bayer(i, j) ? "#120c1c" : far * 1.3 > bayer(i, j) ? C[5] : C[6]; ctx.fillRect(x + i, y + j, 1, 1); }
    box(trim, x, y - 3, w, 3); box(line, x, y - 4, w, 1); box(trim, x, y + h, w, 2); box(trim, left ? a - 4 : c, y - 8, 4, 8); box(trim, left ? a - 4 : c, y + h, 4, 5);
  }
  // And the way you came in, at the bottom.
  if (s && p.type !== "side") { const x = (s[0] + PX) * T; box(trim, x - 4, d, 24, 4); box(line, x - 1, d, 18, 4); box(red[1], x, d, 16, 4); }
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
