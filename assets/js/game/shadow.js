/*
  The Long Road to Dawnspire: her shadow, on the way home and on the hill.

  It starts as anybody's. Then it's too tall, then it has arms, and more of
  them, and they don't move together. Nothing on it is anybody's idea of a
  face until the very end, when there's one eye.
*/
import { chance as grain } from "./touch.js?v=k3";

// From the feet at x, y, going up the picture. how: 0 to 1. size: how big it gets. solid: no dots in it.
export function shade(ctx, x, y, tick, how, { size = 1, color = "#0e1024", solid = false, eye = 0 } = {}) {
  const tall = Math.round((20 + how * 92) * size), wide = (4.5 - how * 0.8) * (0.6 + size * 0.4), head = Math.round((5 + how * 3) * (0.6 + size * 0.4));
  ctx.fillStyle = color;
  const sway = (v) => Math.sin(tick / 47 + v * 2.2) * how * 5 * v * size;
  const dot = (a, b, v) => solid || v < 0.55 + how * 0.3 || ((a + b) & 1) === 0;
  // The legs and the long body, all one line, and a small round head on top of it.
  for (let j = 2; j < tall; j += 1) { const v = j / tall, q = Math.max(1, Math.round(wide * (0.7 + Math.sin(v * Math.PI) * 0.5) * (v > 0.86 ? 0.55 : 1))), a0 = Math.round(x + sway(v)); for (let i = -q; i <= q; i += 1) if (dot(a0 + i, y - j, v)) ctx.fillRect(a0 + i, y - j, 1, 1); }
  const [hx, hy] = [Math.round(x + sway(1)), Math.round(y - tall - head * 0.7)];
  for (let j = -head; j <= head; j += 1) for (let i = -head; i <= head; i += 1) if (Math.hypot(i / 0.86, j) <= head && dot(hx + i, hy + j, 1)) ctx.fillRect(hx + i, hy + j, 1, 1);
  // Arms. Two to begin with.
  const n = how < 0.36 ? 0 : Math.min(12, 2 + Math.floor((how - 0.36) * 16));
  for (let k = 0; k < n; k += 1) {
    const side = k % 2 ? 1 : -1, v = 0.84 - (k >> 1) * 0.085, grown = Math.min(1, (how - 0.36) * 16 - k + 2.5), long = (26 + grain(k, 3, 9) * 26) * size * grown * (0.5 + how * 0.5), slow = 31 + grain(k, 5, 9) * 34, off = grain(k, 7, 9) * 6;
    let a = x + sway(v) + side * wide * 0.6, b = y - tall * v, turn = side > 0 ? -0.5 : Math.PI + 0.5;
    for (let s = 0; s < long; s += 1) {
      const u = s / long;
      turn += side * (0.018 + Math.sin(tick / slow + off + u * 5) * 0.075 / Math.max(0.6, size));
      a += Math.cos(turn); b += Math.sin(turn);
      const t = u < 0.5 ? 2 : u < 0.86 ? (solid && size > 1 ? 2 : 1) : 1;
      if (dot(Math.round(a), Math.round(b), 0.6)) ctx.fillRect(Math.round(a), Math.round(b), t, t);
    }
    for (const d of [-0.9, 0, 0.9]) for (let s = 1; s < 4 * size * grown; s += 1) ctx.fillRect(Math.round(a + Math.cos(turn + d) * s), Math.round(b + Math.sin(turn + d) * s), 1, 1);
  }
  if (eye > 0) {
    const r = head * 0.72, open = Math.max(1, Math.round(r * 0.8 * eye)), look = Math.round(Math.sin(tick / 70) * 1.2);
    for (let j = -open; j <= open; j += 1) for (let i = -Math.round(r); i <= Math.round(r); i += 1) { if ((i / r) ** 2 + (j / open) ** 2 > 1.05) continue; const d = Math.hypot(i - look, j); ctx.fillStyle = d < r * 0.24 ? "#08080f" : d < r * 0.52 ? "#e0282c" : "#fdf8f0"; ctx.fillRect(hx + i, hy + j, 1, 1); }
  }
  return [hx, hy];
}
