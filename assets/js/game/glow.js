/*
  Light, smoke and cloud, all in the same dots as the ground. Each piece is
  painted once and then only moved about, so none of it costs a phone much.
*/

import { fine, num, MAP } from "./fine.js?v=k3";
import { bayer } from "./tiles.js?v=k3";
import { chance as grain } from "./touch.js?v=k3";

// w, h and thick(i, j) are in the game's units; what comes out is in dots.
const shelf = new Map();
function once(key, w, h, colour, thick) {
  let c = shelf.get(key);
  if (c) return c;
  const dot = num(colour); c = fine(w * MAP, h * MAP, (i, j) => (thick(Math.floor(i / MAP), Math.floor(j / MAP)) > bayer(i, j) ? dot : 0));
  if (shelf.size > 60) shelf.delete(shelf.keys().next().value);
  shelf.set(key, c);
  return c;
}

// The shadow of a cloud, going over the fields with the wind.
// How thick it is gets worked out for every fourth dot: the checker hides the difference, and it's sixteen times quicker.
const cloud = (n) => {
  const thick = [];
  return once(`cloud${n}`, 216, 128, "rgba(20,34,84,.2)", (i, j) => {
    const at = (j >> 2) * 54 + (i >> 2); if (thick[at] !== undefined) return thick[at];
    let d = 0; // lumps that run into each other, soft at the edge
    for (let k = 0; k < 7; k += 1) d += Math.max(0, 1 - Math.hypot(((i | 3) - 52 - grain(k, n, 1) * 112) / (46 + grain(k, n, 2) * 22), ((j | 3) - 40 - grain(n, k, 3) * 48) / (32 + grain(n, k, 4) * 14))) ** 1.5;
    return (thick[at] = Math.min(16, d * 24));
  });
};
export function clouds(ctx, top, left, w, h, wide, tall, tick, quick) {
  const W = wide + 260;
  for (let n = 0; n < Math.max(2, Math.round((wide * tall) / 52000)); n += 1) {
    const x = Math.floor((grain(n, 5) * W + tick * (quick ? 0.5 : 0.16) * (0.8 + grain(n, 6) * 0.4)) % W) - 220, y = Math.floor(grain(n, 7) * Math.max(1, tall - 60)) - 20;
    if (y > top + h || y + 128 < top || x > left + w || x + 216 < left) continue;
    ctx.drawImage(cloud(n % 3), x, y);
  }
}

// Sun coming in low between the trees, or down through the leaves. Fixed to the ground, not to you.
const SLANT = 0.62;
const shaft = (h, colour, how) => once(`shaft${h},${colour},${how}`, Math.ceil(46 + h * SLANT), h, colour, (i, j) => { const u = Math.abs(i - 23 - (h - j) * SLANT) / 23; return u < 1 ? how * Math.min(1, (1 - u) * 1.6) * (1 - (j / h) * 0.75) : 0; });
// Cut ahead of time, for the room that's coming.
export const cut = (h, colour, how) => shaft(Math.ceil(h / 16) * 16, colour, how);
export function shafts(ctx, cx, cy, w, h, colour, how, tick) {
  const c = shaft(Math.ceil(h / 16) * 16, colour, how);
  const first = Math.floor((cx - c.width / MAP) / 118);
  for (let k = first; k * 118 < cx + w; k += 1) {
    if (grain(k, 3, 9) < 0.35) continue;
    ctx.globalAlpha = 0.5 + Math.sin(tick / 90 + k * 2) * 0.2;
    ctx.drawImage(c, Math.floor((k * 118 + grain(k, 1, 9) * 50 - cx) / 2) * 2, 0);
  }
  ctx.globalAlpha = 1;
}

// Smoke from a chimney: small and thick at the bottom, wide and nearly gone at the top.
const puff = (r, v, colour) => once(`puff${r},${v},${colour}`, r * 2 + 1, r * 2 + 1, colour, (i, j) => { const d = Math.hypot(i - r, j - r) / (r + 0.3); return d < 1 ? v * Math.min(1, (1 - d) * 2.4) : 0; });
export function smoke(ctx, x, y, tick, seed, wind = 1, colour = "#e8e4e4") {
  for (let i = 0; i < 6; i += 1) {
    const u = ((tick + seed * 29) / 190 + i / 6) % 1, r = 2 + Math.round(u * 6), v = Math.round(13 * (1 - u) ** 1.2);
    if (v < 1) continue;
    ctx.drawImage(puff(r, v, colour), Math.round(x + u * u * 26 * wind + Math.sin(u * 7 + seed) * 2) - r, Math.round(y - u * 34) - r);
  }
}

// Evening and night come in from the edges.
// Two flat steps of it with a thin check between, so the ground's never under a net.
const rim = (w, h, colour, from) => {
  const thick = [], over = (w >> 1) + 1;
  return once(`edges${w},${h},${colour},${from}`, w, h, colour, (i, j) => {
    const at = (j >> 1) * over + (i >> 1); if (thick[at] !== undefined) return thick[at];
    const a = (i | 1) - 0.5, b = (j | 1) - 0.5, d = Math.max(Math.abs(a - w / 2) / (w / 2), Math.abs(b - h / 2) / (h / 2)) * 0.6 + Math.hypot((a - w / 2) / w, (b - h / 2) / h) * 0.75;
    return (thick[at] = (d - from) * 180);
  });
};
export function edges(ctx, w, h, colour, ...from) { for (const f of from) ctx.drawImage(rim(w, h, colour, f), 0, 0); }
// What a place will want by this hour, one piece at a time, before anybody's there to wait for it.
export const EVENING = ["rgba(80,24,84,.12)", 0.86, 1], NIGHT = ["rgba(6,6,34,.2)", 0.78, 0.94];
export const ahead = (hour, w, h) => (hour === "day" ? [0, 1, 2].map((n) => () => cloud(n)) : hour === "sunset" || hour === "dusk" ? [() => rim(w, h, EVENING[0], EVENING[1]), () => rim(w, h, EVENING[0], EVENING[2]), () => shaft(Math.ceil(h / 16) * 16, "#fff0b0", 8)] : [() => rim(w, h, NIGHT[0], NIGHT[1]), () => rim(w, h, NIGHT[0], NIGHT[2])]);
