/*
  The Long Road to Dawnspire: what's strung up over a camp. Flags on one
  line, paper lanterns on the other, from wagon to wagon across the road.

  Nobody's allowed to light the fire, so nobody's lit the lanterns. Light
  one and the others go too, one after another down the line.
*/
import { fine, drawn, lay, prick } from "./fine.js?v=k3";
import { css, dith } from "./tiles.js?v=k3";

const FLAGS = [["red:5", "red:3"], ["sand:9", "sand:6"], ["blue:5", "blue:3"], ["gold:8", "gold:5"], ["mead:5", "mead:3"]], LINE = "ink:1";
const kept = new Map(), once = (key, f) => { if (!kept.has(key)) kept.set(key, f()); return kept.get(key); };
const SHAPE = ["...kkkk...", "..kaaack..", ".kaaabbbk.", "kaaabbbbck", "kbbbbbbcck", "kaabbbbbck", "kaaabbbcck", ".kaabbbck.", "..kbbcck..", "...kkkk..."];
const lantern = (n, on) => once(`l${n}${on}`, () => drawn(SHAPE, on ? { k: "clay:4", a: "gold:10", b: "gold:9", c: "gold:7" } : { k: LINE, a: "stone:11", b: FLAGS[n][0], c: FLAGS[n][1] }));
const flag = (n, up) => once(`f${n}${up}`, () => fine(11, 11, (i, j) => { const w = 4.6 - j * 0.45, m = 5 + (up * j) / 9, u = i - m; return Math.abs(u) > w || j > 9 ? 0 : Math.abs(u) > w - 1 || j === 9 ? FLAGS[n][1] : FLAGS[n][0]; }));
const halo = (r) => once(`h${r}`, () => fine(r * 2 + 1, r * 2 + 1, (i, j) => { const d = Math.hypot(i - r, j - r) / r; return d < 1 && (1 - d) * 0.56 > dith(i, j) ? "gold:9" : 0; }));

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
  const D = Math.round(n * 1.5); ctx.fillStyle = css(LINE); let was = null, from0 = 0, row = null; const [px, py] = ctx.at(x0 + ax, y0), put = (i) => { if (row !== null) ctx.own.fillRect(px + from0, py + row, i - from0, 1); row = null; }; for (let i = 0; i <= D; i += 1) { const u = i / D, y = Math.round((ay + (by - ay) * u + Math.sin(u * Math.PI) * (deep + blow)) * 1.5), m = was === null ? y : was; if (y === m) { if (row !== y) { put(i); row = y; from0 = i; } } else { put(i); ctx.own.fillRect(px + i, py + Math.min(m, y), 1, Math.abs(y - m)); } was = y; } put(D + 1);
  const gap = s.flags ? 10 : 18, many = Math.floor((n - 6) / gap), from = Math.round((n - (many - 1) * gap) / 2);
  for (let k = 0; k < many; k += 1) {
    const i = from + k * gap, x = x0 + ax + i, y = y0 + at(i), hue = (k + seed) % FLAGS.length;
    if (s.flags) { lay(ctx, flag(hue, Math.round(Math.sin(tick / (wind ? 7 : 24) + k * 1.3) * (wind ? 3 : 1))), x, y, 5, -1); continue; }
    const lit = k < on; if (lit) { ctx.globalAlpha = 0.8; lay(ctx, halo(20 + (((tick >> 4) + k) % 2)), x, y + 5); ctx.globalAlpha = 1; }
    ctx.fillStyle = css(LINE); prick(ctx, x, y, 0, 1, 1, 2); lay(ctx, lantern(hue, lit), x, y, 5, -3);
  }
}

// Where a line's lanterns are, in tiles, for the light they give after dark.
export function lamps(s, on) {
  if (s.flags) return []; const n = s.b[0] - s.a[0], gap = 18, many = Math.floor((n - 6) / gap), from = Math.round((n - (many - 1) * gap) / 2), deep = Math.min(13, 5 + n / 16);
  return Array.from({ length: Math.min(on, many) }, (_, k) => { const i = from + k * gap, u = i / n; return [(s.a[0] + i) / 16 - 0.5, (s.a[1] + (s.b[1] - s.a[1]) * u + Math.sin(u * Math.PI) * deep + 5) / 16 - 0.25]; });
}
