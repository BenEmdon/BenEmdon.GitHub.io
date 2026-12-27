/*
  The Long Road to Dawnspire: the big half of five bosses' biggest attacks.

  fx.js does the dots (dust, darkness, notices). These are the things
  themselves, one drawing each (tools/dawnspire-art/bigones.py), moved about
  on top of the fight. t runs 0 to 1, and it lands at 0.47, when the picture
  shakes and the numbers come up.
*/
import { fill, soft } from "./dots.js?v=k3";
import { grain } from "./places.js?v=k3";

export const BIG = { landlord: "claw", tangle: "root", captain: "sword", undertow: "wave", pondman: "hill" };
const part = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const r = (n, k) => grain(n, k, 77);
const HIT = 0.47;

// draw(name, x, y, frame): one of the big drawings, by the middle of its foot.
const MOVE = {
  // It opens over your head, and then it's shut.
  landlord(ctx, { t, draw, hx, hy, w }) {
    const down = part(t, 0.26, 0.38), slam = part(t, 0.42, HIT) ** 2, up = part(t, 0.78, 0.97) ** 2;
    if (!down) return;
    const x = hx + 14, high = hy - 72 - (1 - down) ** 2 * 190, y = high + slam * 76 - up * 300;
    soft(ctx, x, hy, 34, "ink", 0.8 * down * (1 - up), 0.18);
    draw("claw", x + (t > 0.38 && t < 0.42 ? Math.round(Math.sin(t * 900)) : 0), y, t < 0.445 ? 0 : 1, true);
    if (t > HIT) dust(ctx, x, hy, part(t, HIT, 0.8), w);
  },
  // Up from under the floor, at the back first.
  tangle(ctx, { t, draw, w, h, hy, floor }) {
    for (const row of [0, 1]) {
      const n = Math.ceil(w / 58), base = row ? h + 4 : Math.round((floor + hy) / 2) - 4;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, base); ctx.clip();
      for (let i = 0; i < n; i += 1) {
        const k = i * 2 + row, late = r(k, 1) * 0.13 + (row ? 0.05 : 0), u = part(t, 0.1 + late, 0.34 + late), back = part(t, 0.76 + r(k, 2) * 0.1, 0.98) ** 2;
        if (!u) continue;
        const tall = (row ? 200 : 150) + r(k, 3) * 40, up = (1 - (1 - u) ** 3) * (1 + Math.sin(Math.min(1, u) * Math.PI) * 0.06) - back;
        draw("root", Math.round((i + 0.5 + (r(k, 4) - 0.5) * 0.7 + (row ? 0.4 : 0)) * (w / n)), base + 232 - Math.round(tall * up), (k * 7 + row) % 4);
      }
      ctx.restore();
      for (let i = 0; i < n; i += 1) { const u = part(t, 0.1 + r(i * 2 + row, 1) * 0.13, 0.55); if (u > 0 && u < 1) soft(ctx, (i + 0.5 + (r(i * 2 + row, 4) - 0.5) * 0.7) * (w / n), base - 2, 8 + u * 12, "bark2", 0.9 * (1 - u), 0.5); }
    }
  },
  // Up, where it catches the light, and then it's already happened.
  captain(ctx, { t, draw, w, h, hx }) {
    if (t < 0.42) {
      const u = 1 - (1 - part(t, 0.02, 0.2)) ** 3, x = Math.round(w * 0.5), y = Math.round(h * 0.98 - (1 - u) * 260);
      soft(ctx, x, y - 116, 86, "steel4", 0.45 * u, 1.3);
      draw("sword", x, y);
      const g = y - 6 - Math.round(part(t, 0.2, 0.38) * 160); // the light runs up the edge
      if (t > 0.2) for (const [a, b, c, d] of [[-9, 0, 19, 1], [0, -9, 1, 19], [-3, -1, 7, 3], [-1, -3, 3, 7]]) { ctx.fillStyle = "#ffffff"; ctx.fillRect(x - 8 + a, g + b, c, d); }
      return;
    }
    const cut = part(t, 0.42, HIT + 0.02), gone = part(t, 0.58, 0.8), x = Math.round(hx + 128), L = x - 160, W = 320;
    ctx.save(); ctx.beginPath(); ctx.rect(L + W - W * cut, 0, W * Math.max(0, cut - gone), h); ctx.clip();
    draw("crescent", x, h - 4, 0, true);
    ctx.restore();
  },
  // The sea stands up, comes over, and takes its time leaving.
  undertow(ctx, { t, draw, w, h, hx, tick }) {
    const go = part(t, 0.06, HIT) ** 1.35, sink = part(t, 0.62, 0.95) ** 1.6, f = (tick >> 3) % 3;
    if (!part(t, 0.06, 1)) return;
    const x = Math.round(w + 30 - go * (w + 30 - hx + 78) - part(t, HIT, 1) * 120), y = Math.round(h + 6 + sink * (h + 40) + Math.sin(t * 26) * 2);
    for (let i = Math.ceil((w - x) / 120); i >= 0; i -= 1) draw("wave", x + i * 120, y + i * 5 - (i % 2) * 6, ((f + i) % 3) + (i ? 3 : 0));
    if (t > HIT && t < 0.72) { const u = part(t, HIT, 0.72); for (let i = 0; i < 16; i += 1) { const a = r(i, 5) * Math.PI; soft(ctx, hx + Math.cos(a) * (12 + u * 74), h - 44 - Math.sin(a) * (10 + u * 84) + u * u * 50, 5 + r(i, 6) * 9, i % 3 ? "bone4" : "ice3", 1.1 * (1 - u)); } }
    if (sink) for (let i = 0; i < 4; i += 1) fill(ctx, i % 2 ? "blue3" : "ice3", 7 * (1 - part(t, 0.7 + i * 0.05, 1)), 0, h - 14 - i * 11 + Math.round(Math.sin(tick / 9 + i) * 2), w, 3); // what it leaves on the sand
  },
  // It gets dark, and there's a smell of ponds.
  pondman(ctx, { t, draw, w, hx, hy }) {
    const down = part(t, 0.08, HIT) ** 3, up = part(t, 0.74, 0.98) ** 2;
    if (!down) return;
    const squash = t > HIT && t < 0.6 ? Math.round(Math.sin(part(t, HIT, 0.6) * Math.PI * 2) * 5 * (1 - part(t, HIT, 0.6))) : 0, y = Math.round(-10 + down * (hy + 18) - up * (hy + 60)) + squash;
    const from = Math.round(w / 2) - 160 * Math.ceil(w / 320);
    for (let x = from; x < w + 160; x += 320) { draw("hill", x + 160, y); if (y > 232) draw("hill", x + 100, y - 180); }
    if (t > HIT) dust(ctx, hx, hy + 6, part(t, HIT, 0.85), w);
  },
};

// Dust going out along the ground both ways.
function dust(ctx, x, y, u, w) {
  if (u >= 1) return;
  for (let i = 0; i < 26; i += 1) { const s = i % 2 ? 1 : -1, far = (10 + r(i, 1) * 30 + (1 - (1 - u) ** 2) * (40 + r(i, 2) * Math.min(150, w * 0.4))) * s; soft(ctx, x + far, y - 2 - r(i, 3) * 16 * (0.4 + u) - u * 12, 5 + r(i, 4) * 8 + u * 6, ["paper2", "paper3", "paper1"][i % 3], (0.5 + r(i, 5) * 0.35) * (1 - u), 0.7); }
}

export function bigOne(ctx, id, look, o) {
  if (!MOVE[id] || !look || !look.has(`big/${BIG[id]}`)) return false;
  const draw = (name, x, y, frame = 0, flip = false) => look.draw(ctx, `big/${name}`, Math.round(x), Math.round(y), { frame, flip });
  MOVE[id](ctx, { ...o, draw });
  return true;
}
