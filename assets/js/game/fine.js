/*
  The Long Road to Dawnspire: a picture worked out dot by dot, in the map's
  own dots, that goes down as it is. fine(w, h, f): f(i, j) gives a colour
  or nothing. Colours are #rrggbb, rgba(), or a palette name like "gold:7".
*/
import { css } from "./tiles.js?v=k3";
import { spare } from "./slack.js?v=k3";
import { MAP, boxes } from "./dense.js?v=k3";

const seen = new Map();
export function num(c) {
  if (seen.has(c)) return seen.get(c);
  const s = /^[a-z]+:\d+$/.test(c) ? css(c) : c, [r, g, b, a = 1] = s[0] === "#" ? [1, 3, 5].map((n) => parseInt(s.slice(n, n + 2), 16)) : s.match(/[\d.]+/g).map(Number), v = ((Math.round(a * 255) << 24) | (b << 16) | (g << 8) | r) >>> 0;
  seen.set(c, v); return v;
}
export function fine(w, h, f) {
  spare(); w = Math.ceil(w); h = Math.ceil(h);
  const c = document.createElement("canvas"); c.width = w; c.height = h; c.dots = true;
  const x = c.getContext("2d"), I = x.createImageData(w, h), d = new Uint32Array(I.data.buffer);
  for (let j = 0, n = 0; j < h; j += 1) for (let i = 0; i < w; i += 1, n += 1) { const k = f(i, j); if (k) d[n] = typeof k === "number" ? k : num(k); }
  x.putImageData(I, 0, 0); if (w * h > 20000) c.bits = boxes(d, w, h); return c;
}
// Rows of letters, a dot to a letter.
export const drawn = (rows, key) => fine(Math.max(...rows.map((r) => r.length)), rows.length, (i, j) => key[rows[j][i]]);
// Put one down with a dot of it (ax, ay) on a spot counted in the game's units.
export const lay = (ctx, c, x, y, ax = c.width >> 1, ay = c.height >> 1, flip = false) => ctx.stamp(c, 0, 0, c.width, c.height, x, y, -ax, -ay, flip);
// One dot, or a few, so many dots away from a spot.
export const prick = (ctx, x, y, dx, dy, w = 1, h = 1) => { const [a, b] = ctx.at(x, y); ctx.own.fillRect(a + dx, b + dy, w, h); };
export { MAP };
