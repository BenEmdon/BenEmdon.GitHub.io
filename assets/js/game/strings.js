/*
  The Long Road to Dawnspire: what's strung up over a camp. Flags on one
  line, paper lanterns on the other, from wagon to wagon across the road.

  Nobody's allowed to light the fire, so nobody's lit the lanterns. Light
  one and the others go too, one after another down the line.
*/
import { spare } from "./slack.js?v=k3";
import { bayer } from "./places.js?v=k3";

const FLAGS = ["#d8505c", "#f4e4bc", "#4c84c8", "#f0b448", "#5c9c64"], SHADE = ["#a03450", "#ccb490", "#345c9c", "#c48030", "#3c7450"], LINE = "#3c2c38";
const kept = new Map();
const make = (key, w, h, dot) => { if (!kept.has(key)) { spare(); const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) { const k = dot(i, j); if (k) { x.fillStyle = k; x.fillRect(i, j, 1, 1); } } kept.set(key, c); } return kept.get(key); };
const SHAPE = ["..kkk..", ".kabak.", "kaabbck", "kaabbck", "kaabbck", ".kabck.", "..kkk.."];
const lantern = (n, on) => make(`l${n}${on}`, 7, 7, (i, j) => { const q = SHAPE[j][i]; return q === "." ? null : q === "k" ? (on ? "#a8502c" : LINE) : on ? { a: "#fff4c4", b: "#ffe08c", c: "#fcb45c" }[q] : { a: "#fff8e4", b: FLAGS[n], c: SHADE[n] }[q === "a" && j > 2 ? "b" : q]; });
const flag = (n, up) => make(`f${n}${up}`, 6, 7, (i, j) => { const tip = 3 + up; return Math.abs(i + 0.5 - 3 - ((tip - 3) * j) / 7) < 3 - j * 0.42 ? (i > 3 ? SHADE[n] : FLAGS[n]) : null; });
const halo = (r) => make(`h${r}`, r * 2 + 1, r * 2 + 1, (i, j) => { const d = Math.hypot(i - r, j - r) / r; return d < 1 && (1 - d) * 9 > bayer(i, j) ? "#ffd880" : null; });

// Where the lines go, worked out once: from the eaves of one wagon to the eaves of the one across from it, or to a tree if there isn't one.
export function lines(p) {
  const T = 16, W = p.things.filter((o) => o.name.startsWith("wagon")), side = (o) => (o.x + o.w / 2 < p.w / 2 ? 1 : -1), eave = (o) => [(side(o) > 0 ? o.x + o.w : o.x) * T - side(o) * 1, (o.y + o.h) * T - 38], out = [], done = new Set();
  for (const o of W) {
    if (done.has(o)) continue; done.add(o);
    const q = W.filter((v) => !done.has(v) && side(v) !== side(o) && Math.abs(v.y - o.y) < 5).sort((a, b) => Math.abs(a.y - o.y) - Math.abs(b.y - o.y))[0]; if (q) done.add(q);
    const a = eave(o), b = q ? eave(q) : [(side(o) > 0 ? p.w - 0.6 : 0.6) * T, a[1] - 6];
    // Not across the fire: over the top of it, and tied up behind.
    const f = p.things.find((v) => v.name === "bonfire"), hot = !q && f && Math.abs(f.y * T - a[1]) < 40; if (hot) b[1] = f.y * T - 46;
    out.push({ a: a[0] < b[0] ? a : b, b: a[0] < b[0] ? b : a, foot: hot ? f.y * T : Math.max(o.y + o.h, q ? q.y + q.h : 0) * T, flags: out.length % 2 === 1 });
  }
  return out;
}

// One line. x0, y0: where the room's corner is. on: how many of its lanterns have been lit so far.
export function strung(ctx, s, x0, y0, tick, { on = 0, wind = false, seed = 0 } = {}) {
  const [ax, ay] = s.a, [bx, by] = s.b, n = bx - ax, deep = Math.min(13, 5 + n / 16), blow = Math.sin(tick / (wind ? 14 : 46) + seed) * (wind ? 2 : 0.8);
  const at = (i) => { const u = i / n; return Math.round(ay + (by - ay) * u + Math.sin(u * Math.PI) * (deep + blow)); };
  ctx.fillStyle = LINE; for (let i = 0; i <= n; i += 1) ctx.fillRect(x0 + ax + i, y0 + at(i), 1, 1);
  const gap = s.flags ? 10 : 18, many = Math.floor((n - 6) / gap), from = Math.round((n - (many - 1) * gap) / 2);
  for (let k = 0; k < many; k += 1) {
    const i = from + k * gap, x = x0 + ax + i, y = y0 + at(i), hue = (k + seed) % FLAGS.length;
    if (s.flags) { ctx.drawImage(flag(hue, Math.round(Math.sin(tick / (wind ? 7 : 24) + k * 1.3) * (wind ? 2 : 1))), x - 3, y + 1); continue; }
    const lit = k < on; if (lit) { const r = 13 + ((tick >> 4) + k) % 2; ctx.globalAlpha = 0.8; ctx.drawImage(halo(r), x - r, y + 5 - r); ctx.globalAlpha = 1; }
    ctx.fillStyle = LINE; ctx.fillRect(x, y + 1, 1, 1); ctx.drawImage(lantern(hue, lit), x - 3, y + 2);
  }
}

// Where a line's lanterns are, in tiles, for the light they give after dark.
export function lamps(s, on) {
  if (s.flags) return []; const n = s.b[0] - s.a[0], gap = 18, many = Math.floor((n - 6) / gap), from = Math.round((n - (many - 1) * gap) / 2), deep = Math.min(13, 5 + n / 16);
  return Array.from({ length: Math.min(on, many) }, (_, k) => { const i = from + k * gap, u = i / n; return [(s.a[0] + i) / 16 - 0.5, (s.a[1] + (s.b[1] - s.a[1]) * u + Math.sin(u * Math.PI) * deep + 5) / 16 - 0.25]; });
}
