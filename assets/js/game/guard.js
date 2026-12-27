/*
  The Long Road to Dawnspire: the Wardens, once the light's back on.

  They stand along the first bit of the way home, one each side. Nobody told
  them to. Red eyes mean go away and blue eyes mean good evening. As you
  come past, each one looks at you and then puts its head down.

  They're the same drawings as the ones that chased you, with the red swapped
  for blue.
*/
import { spare } from "./slack.js?v=k3";
import { sheetOf, MAP } from "./dense.js?v=k3";
import { RGB, nearest } from "./tiles.js?v=k3";
import { Look } from "./look.js?v=k3";

const WHO = ["map/broom-robot", "map/lamplighter", "map/doorkeeper"];
const kept = new Map();

// In the picture's own dots: d is its entry in the list, w by h dots with the feet at ax, ay.
function paint(name, act, frame, bow, flip) {
  const { d } = Look.size(name), [c, x] = sheetOf(Math.ceil(d.w / MAP) + 2, Math.ceil(d.h / MAP) + 3), W = c.width, H = c.height;
  Look.draw(x, name, flip ? Math.round((d.w - d.ax) / MAP) : Math.round(d.ax / MAP), Math.round(d.ay / MAP), { act, frame, flip });
  const I = x.getImageData(0, 0, W, H), q = I.data; let top = H;
  for (let i = 0; i < q.length; i += 4) {
    if (!q[i + 3]) continue;
    top = Math.min(top, Math.floor(i / 4 / W)); const [r, g, b] = [q[i], q[i + 1], q[i + 2]];
    if (r > 90 && r > g * 1.35 && r > b * 1.2) { const n = RGB[nearest([Math.round((r / 255) ** 2 * 150 + g * 0.35), Math.round((r / 255) * 190 + g * 0.2), Math.round(120 + (r / 255) * 135)])]; [q[i], q[i + 1], q[i + 2]] = n; }
  }
  x.putImageData(I, 0, 0);
  if (bow) { const cut = top + Math.round((d.ay - top) * 0.45), up = document.createElement("canvas"); up.width = W; up.height = cut; up.getContext("2d").drawImage(c, 0, 0, W, cut, 0, 0, W, cut); x.own.clearRect(0, 0, W, cut); x.own.drawImage(up, 0, 4); } // the head and shoulders come down over the rest
  return c;
}

// Feet at x, y. side: l or r, the way it's looking. bow: head down. seen: it's just noticed you.
export function guard(ctx, x, y, tick, { kind = 0, side = "l", bow = false, seen = false } = {}) {
  const name = WHO[kind % WHO.length], flip = side === "r", fr = seen && !bow ? 6 : bow ? 0 : Math.floor(tick / 30 + kind) % 2, key = `${name}${fr}${bow}${flip}`;
  if (!Look.has(name)) return;
  if (!kept.has(key)) { spare(); kept.set(key, paint(name, "stand", fr, bow, flip)); }
  const { d } = Look.size(name), c = kept.get(key);
  ctx.stamp(c, 0, 0, c.width, c.height, x, y, -Math.round(Math.round((flip ? d.w - d.ax : d.ax) / MAP) * MAP), -Math.round(Math.round(d.ay / MAP) * MAP));
}
