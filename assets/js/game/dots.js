/*
  The Long Road to Dawnspire: light, smoke, frost and falling apart, in dots.

  One recipe for all of it, the same as the map's weather: work out how much
  of something there is at a dot, from 0 to 1, and draw the dot, solid, if
  that's more than its place in the four by four pattern. Nothing is ever
  half see-through. Everything here is drawn once and kept, so it costs
  nothing to use a lot of it.

    fill(ctx, "ink", 6, x, y, w, h)      6 dots in every 16
    fade(ctx, "ink", 0.4, w, h)          the whole picture, 0 to 1
    soft(ctx, x, y, r, "ember2", 0.8)    a round cloud, thick in the middle
    edges(ctx, "red1", 0.6, w, h)        coming in from the sides
    flame(ctx, x, y, tick)               one tongue of fire, its foot at x, y
    puff(buf, x, y, r, "stone2", 0.8)    the same cloud, on a Surface
*/

import { IDX, bayer, tables } from "./pixels.js?v=k3";
import { nearAll } from "./light.js?v=k3";

const [, , LIT] = tables({ look: "field", cloak: "cobalt" });
const col = (k) => { if (IDX[k] === undefined) return k; const v = LIT[IDX[k]]; return `rgb(${nearAll([v & 255, (v >> 8) & 255, (v >> 16) & 255])})`; };
export const ink = (k) => inkOf(col(k)); // a colour by its name in the palette, as one number
const at = (x, y) => (bayer(x, y) + 0.5) / 16;
// A little picture put down all at once: how(x, y) says which colour goes there, or nothing.
const inks = new Map(); let nib = null;
export const inkOf = (k) => { let v = inks.get(k); if (v === undefined) { nib ||= document.createElement("canvas").getContext("2d"); nib.fillStyle = k; const n = parseInt(nib.fillStyle.slice(1), 16); inks.set(k, v = ((255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0); } return v; };
export function pixels(w, h, how) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"), I = x.createImageData(w, h), px = new Uint32Array(I.data.buffer);
  for (let j = 0, p = 0; j < h; j += 1) for (let i = 0; i < w; i += 1, p += 1) { const k = how(i, j); if (k) px[p] = inkOf(k); }
  x.putImageData(I, 0, 0); return c;
}
export const dotted = (w, h, colour, is) => pixels(w, h, (i, j) => (is(i, j) ? colour : null)); // all of it one colour
const make = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const shelf = new Map();
const kept = (key, fn) => { let v = shelf.get(key); if (!v) { v = fn(); shelf.set(key, v); if (shelf.size > 700) shelf.delete(shelf.keys().next().value); } return v; };
// Dots wherever there's enough of it. how(x, y) is 0 to 1.
const paint = (w, h, k, how) => dotted(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), col(k), (i, j) => how(i, j) > at(i, j));

export const tile = (ctx, k, n) => kept(`tile${k}${n}`, () => ctx.createPattern(paint(4, 4, k, () => n / 16), "repeat"));
export function fill(ctx, k, n, x, y, w, h) {
  const m = Math.max(0, Math.min(16, Math.round(n)));
  if (!m) return;
  ctx.fillStyle = m === 16 ? col(k) : tile(ctx, k, m);
  if (ctx.D) ctx.fillRect(x, y, w, h); else ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
export const fade = (ctx, k, v, w, h) => fill(ctx, k, v * 16, -8, -8, w + 16, h + 16);

// The dark drawing back from a line across the middle, top and bottom. v: 1 shut, 0 open.
export function curtain(ctx, k, v, y, w, h) {
  const [B, W] = [48, w + 16], u = 1 - (1 - v) ** 1.6, e = Math.round((1 - u) * (Math.max(y, h - y) + B)) - B;
  for (const s of [-1, 1]) {
    const row = (from, n, m) => fill(ctx, k, m, -8, s > 0 ? y + from : y - from - n, W, n);
    for (let i = 0; i < 16; i += 1) { const a = e + i * 3; if (a + 3 > 0) row(Math.max(0, a), Math.min(3, a + 3), i + 1); }
    row(Math.max(0, e + B), h + 16, 16);
  }
}

export function soft(ctx, x, y, r, k, v = 1, flat = 1) {
  const R = Math.max(1, Math.round(r));
  const V = Math.round(v * 10) / 10;
  if (V <= 0) return;
  const F = Math.max(1, Math.round(R * flat));
  if (ctx.D) { // finer dots: the same cloud, made of the picture's own
    const [A, B] = [Math.max(1, Math.round(r * ctx.D)), Math.max(1, Math.round(r * ctx.D * flat))];
    const c = kept(`soft${A},${B},${V}${k}`, () => paint(A * 2 + 1, B * 2 + 1, k, (i, j) => (1 - Math.hypot((i - A) / (A + 0.5), (j - B) / (B + 0.5))) * 2 * V));
    ctx.stamp(c, 0, 0, c.width, c.height, x, y, -A, -B);
    return;
  }
  ctx.drawImage(kept(`soft${R},${F},${V}${k}`, () => paint(R * 2 + 1, F * 2 + 1, k, (i, j) => (1 - Math.hypot((i - R) / (R + 0.5), (j - F) / (F + 0.5))) * 2 * V)), Math.round(x) - R, Math.round(y) - F);
}

export function edges(ctx, k, v, w, h) {
  const V = Math.round(Math.min(1, v) * 8) / 8;
  if (V <= 0) return;
  if (ctx.D) { [w, h] = [Math.ceil(w * ctx.D), Math.ceil(h * ctx.D)]; const c = kept(`edges${k}${V},${w},${h}`, () => paint(w, h, k, (i, j) => { const d = Math.max(Math.abs(i / w - 0.5), Math.abs(j / h - 0.5)) * 2; return Math.min(0.8, (d - (1 - V * 0.3)) * 2.6); })); ctx.stamp(c, 0, 0, w, h, 0, 0); return; }
  ctx.drawImage(kept(`edges${k}${V},${w},${h}`, () => paint(w, h, k, (i, j) => { const d = Math.max(Math.abs(i / w - 0.5), Math.abs(j / h - 0.5)) * 2; return Math.min(0.8, (d - (1 - V * 0.3)) * 2.6); })), 0, 0);
}

// A tongue of fire: white hot at the foot, coming apart at the tip.
const FIRE = ["ember4", "ember3", "ember2", "ember1"];
export function flame(ctx, x, y, tick, size = 1) {
  size *= ctx.D || 1;
  const f = Math.floor(tick / 4) % 8;
  const [w, h] = [Math.round(9 * size) | 1, Math.round(25 * size)];
  const c = kept(`flame${f},${w},${h}`, () => {
    const hot = FIRE.map(col), rows = Array.from({ length: h }, (_, j) => { const v = j / h; return [v, (w / 2) * Math.min(1, 0.7 + v * 2) * (1 - v) ** 0.8, w / 2 + 2 + Math.sin(v * 4 + (f / 8) * Math.PI * 2) * 0.38 * w * v, 1.24 - v * 1.05 + 0.12 * Math.sin((f / 8) * Math.PI * 2)]; }); // v: 0 at the foot
    return pixels(w + 4, h, (i, y) => {
      const j = h - 1 - y, [v, half, mid, warm] = rows[j], d = Math.abs(i + 0.5 - mid) / (half + 0.1); void v;
      if (d > 1) return null;
      const q = (1 - d * 0.75) * warm + (at(i, h - j) - 0.5) * 0.5; // 1.5 hot, 0 out
      return q < 0.14 ? null : hot[q > 1.05 ? 0 : q > 0.72 ? 1 : q > 0.4 ? 2 : 3];
    });
  });
  if (ctx.D) ctx.stamp(c, 0, 0, c.width, c.height, x, y, -(c.width >> 1), -h); else ctx.drawImage(c, Math.round(x) - (c.width >> 1), Math.round(y) - h);
}

export function puff(buf, x, y, r, k, v = 1, flat = 0.85) {
  const [X, Y] = [Math.round(x), Math.round(y)], F = r * flat, { w, h, px } = buf, c = typeof k === "string" ? IDX[k] : k;
  if (!(v > 0) || !(r > 0)) return;
  // How far out a dot can still be, for each of the four places in a row of the pattern.
  const far = new Float64Array(4), from = Math.max(-Math.floor(r), -X), to = Math.min(Math.floor(r), w - 1 - X);
  for (let j = Math.max(-Math.floor(F), -Y), e = Math.min(Math.floor(F), h - 1 - Y); j <= e; j += 1) {
    const b = Y + j, up = (j / F) ** 2; let most = 0;
    for (let q = 0; q < 4; q += 1) { const d = 1 - at(q, b) / (2 * v); far[q] = d > 0 ? d * d - up : 0; if (far[q] > most) most = far[q]; }
    if (most <= 0) continue;
    const n = Math.min(Math.floor(r), Math.ceil(Math.sqrt(most) * r)), o = b * w + X, rr = r * r;
    for (let i = Math.max(from, -n), z = Math.min(to, n); i <= z; i += 1) if ((i * i) / rr < far[(X + i) & 3]) px[o + i] = c;
  }
}
