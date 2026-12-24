/*
  The Long Road to Dawnspire: the Wardens, once the light's back on.

  They stand along the first bit of the way home, one each side. Nobody told
  them to. Red eyes mean go away and blue eyes mean good evening. As you
  come past, each one looks at you and then puts its head down.

  They're the same drawings as the ones that chased you, with the red swapped
  for blue.
*/
import { spare } from "./slack.js?v=k3";
import { Look } from "./look.js?v=k3";

const WHO = ["map/broom-robot", "map/lamplighter", "map/doorkeeper"];
const kept = new Map();

function paint(name, act, frame, bow, flip) {
  const { w, h, ax, ay } = Look.size(name), c = document.createElement("canvas"); c.width = w; c.height = h + 2;
  const x = c.getContext("2d", { willReadFrequently: true });
  Look.draw(x, name, flip ? w - ax : ax, ay, { act, frame, flip });
  const d = x.getImageData(0, 0, w, h), q = d.data; let top = h;
  for (let i = 0; i < q.length; i += 4) {
    if (!q[i + 3]) continue;
    top = Math.min(top, Math.floor(i / 4 / w));
    const [r, g, b] = [q[i], q[i + 1], q[i + 2]];
    if (r > 90 && r > g * 1.35 && r > b * 1.2) { const v = r / 255; q[i] = Math.round(v * v * 150 + g * 0.35); q[i + 1] = Math.round(v * 190 + g * 0.2); q[i + 2] = Math.round(120 + v * 135); }
  }
  x.putImageData(d, 0, 0);
  if (bow) { // the head and shoulders come down over the rest
    const cut = top + Math.round((ay - top) * 0.45), up = document.createElement("canvas"); up.width = w; up.height = cut;
    up.getContext("2d").drawImage(c, 0, 0, w, cut, 0, 0, w, cut);
    x.clearRect(0, 0, w, cut); x.drawImage(up, 0, 3);
  }
  return c;
}

// Feet at x, y. side: l or r, the way it's looking. bow: head down. seen: it's just noticed you.
export function guard(ctx, x, y, tick, { kind = 0, side = "l", bow = false, seen = false } = {}) {
  const name = WHO[kind % WHO.length], flip = side === "r", fr = seen && !bow ? 6 : bow ? 0 : Math.floor(tick / 30 + kind) % 2, key = `${name}${fr}${bow}${flip}`;
  if (!Look.has(name)) return;
  if (!kept.has(key)) { spare(); kept.set(key, paint(name, "stand", fr, bow, flip)); }
  const { w, ax, ay } = Look.size(name);
  ctx.fillStyle = "rgba(8,12,28,.4)"; ctx.fillRect(x - 13, y - 1, 27, 3); ctx.fillRect(x - 10, y + 2, 21, 1);
  ctx.drawImage(kept.get(key), x - (flip ? w - ax : ax), y - ay);
}
