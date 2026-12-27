/*
  The Long Road to Dawnspire: the castle garden. Clipped hedges with
  rounded ends, and three sorts of topiary, all of it out of one leaf.
*/
import { spare } from "./slack.js?v=k3";
import { hedge as clipped, bed } from "./rise.js?v=k3";
import { T } from "./castle.js?v=k3";
import { chance as grain } from "./touch.js?v=k3";

const kept = new Map();
const once = (key, f) => { if (!kept.has(key)) { spare(); kept.set(key, f()); } return kept.get(key); };

// Butterflies: they go from bed to bed, and never the same way twice running.
export function flutter(ctx, beds, tick, ox, oy) {
  [["#fff4c8", "#f0c068"], ["#ffffff", "#94bcf4"], ["#ffd8dc", "#f08c8c"]].forEach(([a, b], n) => {
    if (!beds.length) return;
    const leg = Math.floor((tick + n * 260) / 520), u = ((tick + n * 260) % 520) / 520, on = (k) => { const o = beds[Math.floor(grain(k, n, 3) * beds.length)]; return [(o.x + 0.5 + grain(k, n, 4) * (o.w - 1)) * T, (o.y + o.h) * T - 12 - grain(k, n, 5) * 14]; };
    const [p, q] = [on(leg), on(leg + 1)], m = Math.max(0, Math.min(1, (u - 0.35) / 0.65)), s = m * m * (3 - 2 * m), up = Math.sin(m * Math.PI);
    const x = Math.round(ox + p[0] + (q[0] - p[0]) * s + Math.sin(tick / 9 + n) * up * 5), y = Math.round(oy + p[1] + (q[1] - p[1]) * s - up * 22 + Math.sin(tick / 5 + n * 2) * up * 4), open = m > 0 ? Math.floor(tick / 5) % 2 : Math.floor(tick / 26 + n) % 3 > 0;
    ctx.fillStyle = "#2c1c28"; ctx.fillRect(x, y - 1, 1, 3);
    for (const d of [-1, 1]) { ctx.fillStyle = a; if (open) { ctx.fillRect(d > 0 ? x + 1 : x - 2, y - 2, 2, 2); ctx.fillStyle = b; ctx.fillRect(x + d, y, 1, 1); ctx.fillRect(x + d * 2, y - 2, 1, 1); } else { ctx.fillRect(x + d, y - 2, 1, 2); } }
  });
}
export const grows = (o) => o.name === "hedge" || o.name.startsWith("topiary") || o.name.startsWith("bed-");
// x, y: its left edge and the bottom of its last row.
export function draw(ctx, o, x, y, wob, tick, show) {
  const lean = wob && tick - wob[0] < 30 ? Math.round(Math.sin((tick - wob[0]) / 2.4) * (1 - (tick - wob[0]) / 30) * 2) : 0;
  if (o.name === "hedge") { const c = once(`h${o.w}x${o.h}.${(o.x * 7 + o.y * 3) % 5}`, () => clipped(o.w, o.h, (o.x * 7 + o.y * 3) % 5)); ctx.stamp(c, 0, 0, c.width, c.height, x + lean, y, 0, 1 - c.height); return; }
  if (o.name.startsWith("bed-")) { const n = Math.round((Math.sin(tick / 38 + x * 0.05) + 1) * 0.5 + 0.02), c = once(`${o.name}${o.w}x${o.h}.${n}`, () => bed(o.name, o.w, o.h, n)); ctx.stamp(c, 0, 0, c.width, c.height, x, y, 0, 1 - c.height); return; }
  show(ctx, `prop/${o.name}`, x + (o.w * T >> 1) + lean, y);
}
